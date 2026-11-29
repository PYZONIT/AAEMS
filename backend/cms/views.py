from django.db.models import Q
from django.db.models.functions import Coalesce
from django.utils.dateparse import parse_date
from rest_framework import generics
from rest_framework.exceptions import ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import FAQ, ContentBlock, Event, Facility, GalleryImage, SiteSettings, Vacancy
from .serializers import (
    ContentBlockSerializer,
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


class ContentBlockListView(generics.ListAPIView):
    serializer_class = ContentBlockSerializer
    pagination_class = None

    def get_queryset(self):
        queryset = ContentBlock.objects.all()
        page = self.request.query_params.get("page")
        return queryset.filter(page=page) if page else queryset
