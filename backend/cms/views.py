import hmac

from django.conf import settings
from django.core import signing
from django.db.models.functions import Coalesce
from django.http import Http404
from django.utils.dateparse import parse_date
from rest_framework import generics
from rest_framework.exceptions import NotAuthenticated, ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import FAQ, Event, Facility, GalleryImage, Page, SiteSettings, Vacancy
from .pages import get_page
from .serializers import (
    EventSerializer,
    FacilitySerializer,
    FAQSerializer,
    GalleryImageSerializer,
    SiteSettingsSerializer,
    VacancySerializer,
)


def _choice_param(request, name, choices):
    """Return a validated ?name= value, or None when it is absent."""
    value = request.query_params.get(name)
    if not value:
        return None
    if value not in choices:
        raise ValidationError({name: f"Must be one of: {', '.join(choices)}."})
    return value


def _date_param(request, name):
    value = request.query_params.get(name)
    if not value:
        return None
    try:
        parsed = parse_date(value)
    except ValueError:
        parsed = None
    if parsed is None:
        raise ValidationError({name: "Use the format YYYY-MM-DD."})
    return parsed


class SiteSettingsView(APIView):
    def get(self, request):
        return Response(SiteSettingsSerializer(SiteSettings.load()).data)


class FacilityListView(generics.ListAPIView):
    queryset = Facility.objects.prefetch_related("images")
    serializer_class = FacilitySerializer
    pagination_class = None


class GalleryListView(generics.ListAPIView):
    serializer_class = GalleryImageSerializer
    pagination_class = None

    def get_queryset(self):
        queryset = GalleryImage.objects.all()
        category = _choice_param(self.request, "category", GalleryImage.Category.values)
        return queryset.filter(category=category) if category else queryset


class VacancyListView(generics.ListAPIView):
    queryset = Vacancy.objects.filter(is_open=True)
    serializer_class = VacancySerializer
    pagination_class = None


class EventPagination(PageNumberPagination):
    page_size = 100
    page_size_query_param = "page_size"
    max_page_size = 500


class EventListView(generics.ListAPIView):
    serializer_class = EventSerializer
    pagination_class = EventPagination

    def get_queryset(self):
        request = self.request
        queryset = Event.objects.all()
        category = _choice_param(request, "category", Event.Category.values)
        if category:
            queryset = queryset.filter(category=category)
        date_from = _date_param(request, "from")
        date_to = _date_param(request, "to")
        # A multi-day item is included when any part of it falls inside the range.
        if date_from:
            queryset = queryset.annotate(last_day=Coalesce("end_date", "start_date")).filter(last_day__gte=date_from)
        if date_to:
            queryset = queryset.filter(start_date__lte=date_to)
        if request.query_params.get("key", "").lower() in {"1", "true"}:
            queryset = queryset.filter(is_key_date=True)
        return queryset


class FAQListView(generics.ListAPIView):
    serializer_class = FAQSerializer
    pagination_class = None

    def get_queryset(self):
        queryset = FAQ.objects.all()
        page = _choice_param(self.request, "page", FAQ.Page.values)
        return queryset.filter(page=page) if page else queryset


PREVIEW_SALT = "aaems.cms.preview"
PREVIEW_MAX_AGE = 60 * 60  # a preview link works for an hour


def has_shared_secret(request):
    """True when the request comes from the website's server (it sends the shared secret)."""
    secret = settings.CMS_SHARED_SECRET
    sent = request.headers.get("X-CMS-Secret", "")
    return bool(secret) and hmac.compare_digest(sent.encode(), secret.encode())


class PageContentView(APIView):
    """A page's complete content. ?draft=1 (website server only) returns unpublished edits, for previews."""

    def get(self, request, slug):
        schema = get_page(slug)
        if schema is None:
            raise Http404
        page = Page.objects.filter(slug=slug).first()
        doc = page.published if page else {}
        if request.query_params.get("draft") == "1":
            if not has_shared_secret(request):
                raise NotAuthenticated("Drafts are only served to the website.")
            if page and page.draft is not None:
                doc = page.draft
        return Response(schema.resolve(doc))


class PageShareImageView(APIView):
    """The picture shown when a link to the page is shared: the page's chosen photograph as a 1200 × 630 JPEG,
    cut around its focal point. JPEG, because WhatsApp and others do not reliably preview WebP."""

    def get(self, request, slug):
        from django.http import FileResponse

        from .media import share_image

        schema = get_page(slug)
        page = Page.objects.filter(slug=slug).first()
        if schema is None or "seo" not in schema.defaults():
            raise Http404
        image = schema.resolve(page.published if page else {}).get("seo", {}).get("image") or {}
        path = share_image(image)
        if path is None:
            raise Http404
        response = FileResponse(open(path, "rb"), content_type="image/jpeg")
        response["Cache-Control"] = "public, max-age=86400"
        return response


class PreviewVerifyView(APIView):
    """Checks a preview link made by the admin (cms.admin) and says which page it opens."""

    def get(self, request):
        if not has_shared_secret(request):
            raise NotAuthenticated("Only the website can check preview links.")
        try:
            data = signing.loads(request.query_params.get("token", ""), salt=PREVIEW_SALT, max_age=PREVIEW_MAX_AGE)
        except signing.BadSignature:
            raise ValidationError({"token": "This preview link has expired. Open the preview again from the admin."})
        schema = get_page(data.get("slug", ""))
        if schema is None:
            raise ValidationError({"token": "Unknown page."})
        return Response({"slug": schema.slug, "path": schema.path})
