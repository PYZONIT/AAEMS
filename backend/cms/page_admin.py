"""Website pages in the admin: the list of pages and the page editor.

The editor (templates/admin/cms/page/editor.html, static/aaems/admin/page-editor.js) keeps a working copy of
the page and saves it as a draft a moment after each change. Nothing reaches visitors until someone with the
"Can publish website pages" permission presses Publish; every publish is kept as a revision that can be
restored. Two people editing one page cannot overwrite each other: each save carries the version it started
from, and a stale save is refused with the name of whoever saved in between.
"""

import json
import re

from django.conf import settings
from django.contrib import admin
from django.core import signing
from django.core.exceptions import PermissionDenied, ValidationError
from django.db import transaction
from django.http import Http404, HttpResponseRedirect, JsonResponse
from django.template.response import TemplateResponse
from django.urls import path, reverse
from django.utils import timezone
from django.utils.html import strip_tags
from django.views.decorators.http import require_POST

from . import revalidate
from .media import process_upload
from .models import MediaAsset, Page, PageRevision
from .pages import all_pages, get_page
from .pages.fields import Image, List
from .pages.library import library_for_editor
from .views import PREVIEW_SALT

KEEP_REVISIONS = 60
MARKUP_RE = re.compile(r"\[\*\]|\*\*|\*|\[([^\]]+)\]\([^)]+\)")


def _person(user):
    if not user:
        return ""
    return user.get_full_name() or user.get_username()


def _when(dt):
    return dt.isoformat() if dt else None


def _plain(text):
    """Markup removed, for search results."""
    return MARKUP_RE.sub(lambda m: m.group(1) or "", text)


def _upload_json(asset):
    return {
        "upload": asset.id,
        "alt": asset.alt,
        "title": asset.title,
        "w": asset.width,
        "h": asset.height,
        "thumb": asset.url(asset.widths[0]),
        "preview": asset.url(1024),
        "uploadedAt": _when(asset.created_at),
        "uploadedBy": _person(asset.uploaded_by),
    }


def _texts(schema, doc):
    """(section, field label, text) for every piece of wording on a page, for search."""
    for section in schema.sections:
        values = doc.get(section.key, {})
        for key, field in section.fields.items():
            yield from _field_texts(section, field.label, field, values.get(key), f"{section.key}.{key}")


def _field_texts(section, label, field, value, path):
    if isinstance(value, str):
        yield section, label, path, value
    elif isinstance(field, List) and isinstance(value, list):
        for i, item in enumerate(value):
            for key, sub in field.fields.items():
                yield from _field_texts(section, f"{label} › {sub.label}", sub, item.get(key), f"{path}.{i}.{key}")
    elif isinstance(value, list):
        for line in value:
            if isinstance(line, str):
                yield section, label, path, line
    elif isinstance(value, dict) and not isinstance(field, Image):
        for part in ("label", "href"):
            if isinstance(value.get(part), str):
                yield section, label, path, value[part]


class PageAdmin(admin.ModelAdmin):
    """Registered for cms.Page. Replaces the stock list and form with the pages list and the editor."""

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    def can_publish(self, request):
        return request.user.has_perm("cms.publish_page")

    # ------------------------------------------------------------------ URLs
    def get_urls(self):
        def view(fn, post=False):
            wrapped = self.admin_site.admin_view(fn)
            return require_POST(wrapped) if post else wrapped

        return [
            path("<slug:slug>/save/", view(self.save_view, post=True), name="cms_page_save"),
            path("<slug:slug>/publish/", view(self.publish_view, post=True), name="cms_page_publish"),
            path("<slug:slug>/discard/", view(self.discard_view, post=True), name="cms_page_discard"),
            path("<slug:slug>/revisions/", view(self.revisions_view), name="cms_page_revisions"),
            path("<slug:slug>/revisions/<int:revision_id>/", view(self.revision_view), name="cms_page_revision"),
            path("<slug:slug>/preview/", view(self.preview_view), name="cms_page_preview"),
            path("photos/", view(self.photos_view), name="cms_page_photos"),
            path("photos/<int:pk>/", view(self.photo_view, post=True), name="cms_page_photo"),
        ] + super().get_urls()

    # ------------------------------------------------------------------ helpers
    def _load(self, request, slug, change=False):
        schema = get_page(slug)
        if schema is None:
            raise Http404("No such page.")
        allowed = self.has_change_permission(request) if change else self.has_view_permission(request)
        if not allowed:
            raise PermissionDenied
        page, _ = Page.objects.get_or_create(slug=slug)
        return schema, page

    def _json_body(self, request):
        try:
            return json.loads(request.body or b"{}")
        except ValueError:
            raise ValidationError("The editor sent something unreadable. Reload the page.")

    def _conflict(self, page):
        """The page changed since this editor loaded it: say who changed it last."""
        changes = [(page.draft_saved_at, page.draft_saved_by), (page.published_at, page.published_by)]
        changes = [c for c in changes if c[0]]
        who = _person(max(changes, key=lambda c: c[0])[1]) if changes else ""
        return JsonResponse(
            {
                "error": "conflict",
                "message": f"{who or 'Someone else'} changed this page while you had it open. Reload to see the latest version, then make your last change again.",
                "version": page.version,
            },
            status=409,
        )

    def _state(self, page):
        return {
            "version": page.version,
            "hasDraft": page.draft is not None,
            "publishedAt": _when(page.published_at),
            "publishedBy": _person(page.published_by),
            "draftSavedAt": _when(page.draft_saved_at),
            "draftSavedBy": _person(page.draft_saved_by),
        }

    def _site_paths(self):
        """Every page and section address, offered as suggestions in link boxes."""
        paths = []
        for schema in all_pages():
            if schema.slug == "site":
                continue
            paths.append({"path": schema.path, "title": schema.title})
            paths += [{"path": f"{schema.path}#{s.anchor}", "title": f"{schema.title} › {s.label}"} for s in schema.sections if s.anchor]
        return paths

    def _uploads_for(self, schema, *docs):
        ids = set()
        for doc in docs:
            ids |= schema.upload_ids(doc)
        return {str(a.id): _upload_json(a) for a in MediaAsset.objects.filter(id__in=ids)}

    # ------------------------------------------------------------------ list of pages
    def changelist_view(self, request, extra_context=None):
        if not self.has_view_permission(request):
            raise PermissionDenied
        rows = {p.slug: p for p in Page.objects.select_related("published_by", "draft_saved_by")}
        groups = {}
        query = request.GET.get("q", "").strip()[:100]
        results = []
        for schema in all_pages():
            page = rows.get(schema.slug)
            status = "draft" if page and page.draft is not None else "published" if page and page.published_at else "original"
            groups.setdefault(schema.group, []).append(
                {
                    "schema": schema,
                    "status": status,
                    "page": page,
                    "sections": len(schema.sections),
                    "edit_url": reverse("admin:cms_page_change", args=[schema.slug]),
                    "site_url": f"{settings.FRONTEND_URL}{schema.path}",
                }
            )
            if query:
                doc = schema.complete(page.draft if page and page.draft is not None else (page.published if page else {}))
                needle = query.lower()
                for section, label, field_path, text in _texts(schema, doc):
                    plain = _plain(text)
                    at = plain.lower().find(needle)
                    if at == -1:
                        continue
                    start = max(0, at - 60)
                    results.append(
                        {
                            "page": schema.title,
                            "section": section.label,
                            "field": label,
                            "before": ("…" if start else "") + plain[start:at],
                            "match": plain[at : at + len(query)],
                            "after": plain[at + len(query) : at + len(query) + 90] + ("…" if len(plain) > at + len(query) + 90 else ""),
                            "url": reverse("admin:cms_page_change", args=[schema.slug]) + f"#f={field_path}",
                        }
                    )
        # "Every page" (site-wide) first, then the pages in menu order
        ordered = sorted(groups.items(), key=lambda kv: kv[0] != "Every page")
        context = {
            **self.admin_site.each_context(request),
            "title": "Website pages",
            "groups": ordered,
            "query": query,
            "results": results[:80],
            "result_count": len(results),
            "drafts": sum(1 for g in groups.values() for p in g if p["status"] == "draft"),
            "can_publish": self.can_publish(request),
            "opts": self.model._meta,
            **(extra_context or {}),
        }
        return TemplateResponse(request, "admin/cms/page/index.html", context)

    # ------------------------------------------------------------------ the editor
    def change_view(self, request, object_id, form_url="", extra_context=None):
        schema, page = self._load(request, object_id)
        published = schema.complete(page.published)
        working = schema.complete(page.draft) if page.draft is not None else published
        data = {
            "page": schema.describe(),
            "doc": working,
            "published": published,
            "defaults": schema.defaults(),
            "state": self._state(page),
            "uploads": self._uploads_for(schema, working, published),
            "library": library_for_editor(),
            "perms": {"change": self.has_change_permission(request), "publish": self.can_publish(request)},
            "sitePaths": self._site_paths(),
            "previewEnabled": bool(settings.CMS_SHARED_SECRET),
            "liveRefresh": revalidate.is_configured(),
            "urls": {
                "save": reverse("admin:cms_page_save", args=[schema.slug]),
                "publish": reverse("admin:cms_page_publish", args=[schema.slug]),
                "discard": reverse("admin:cms_page_discard", args=[schema.slug]),
                "revisions": reverse("admin:cms_page_revisions", args=[schema.slug]),
                "preview": reverse("admin:cms_page_preview", args=[schema.slug]),
                "photos": reverse("admin:cms_page_photos"),
                "index": reverse("admin:cms_page_changelist"),
                "site": f"{settings.FRONTEND_URL}{schema.path}",
            },
        }
        context = {
            **self.admin_site.each_context(request),
            "title": schema.title,
            "schema": schema,
            "editor_data": data,
            "opts": self.model._meta,
            **(extra_context or {}),
        }
        return TemplateResponse(request, "admin/cms/page/editor.html", context)

    def save_view(self, request, slug):
        schema, _ = self._load(request, slug, change=True)
        try:
            body = self._json_body(request)
        except ValidationError as exc:
            return JsonResponse({"error": "invalid", "message": exc.messages[0]}, status=400)
        with transaction.atomic():
            page = Page.objects.select_for_update().get(slug=slug)
            if body.get("version") != page.version:
                return self._conflict(page)
            doc, errors = schema.clean(body.get("doc"))
            page.draft = None if doc == schema.complete(page.published) else doc
            page.version += 1
            page.draft_saved_at = timezone.now()
            page.draft_saved_by = request.user
            page.save()
        return JsonResponse({"ok": True, "state": self._state(page), "errors": errors})

    def publish_view(self, request, slug):
        schema, _ = self._load(request, slug, change=True)
        if not self.can_publish(request):
            return JsonResponse({"error": "forbidden", "message": "You can edit this page but not publish it. Ask an administrator to publish your changes."}, status=403)
        body = self._json_body(request)
        with transaction.atomic():
            page = Page.objects.select_for_update().get(slug=slug)
            if body.get("version") != page.version:
                return self._conflict(page)
            source = page.draft if page.draft is not None else page.published
            doc, errors = schema.clean(source)
            if errors:
                return JsonResponse(
                    {"error": "invalid", "message": "Some fields need attention before this page can be published.", "errors": errors},
                    status=400,
                )
            now = timezone.now()
            page.published = doc
            page.draft = None
            page.version += 1
            page.published_at = now
            page.published_by = request.user
            page.save()
            note = str(body.get("note") or "").strip()[:200]
            PageRevision.objects.create(page=page, data=doc, note=note, created_by=request.user)
            stale = PageRevision.objects.filter(page=page).order_by("-created_at", "-id").values_list("id", flat=True)[KEEP_REVISIONS:]
            PageRevision.objects.filter(id__in=list(stale)).delete()
        live = revalidate.send([f"page:{slug}"])
        return JsonResponse({"ok": True, "state": self._state(page), "published": doc, "live": live})

    def discard_view(self, request, slug):
        schema, _ = self._load(request, slug, change=True)
        body = self._json_body(request)
        with transaction.atomic():
            page = Page.objects.select_for_update().get(slug=slug)
            if body.get("version") != page.version:
                return self._conflict(page)
            page.draft = None
            page.version += 1
            page.save()
        return JsonResponse({"ok": True, "state": self._state(page), "doc": schema.complete(page.published)})

    def revisions_view(self, request, slug):
        schema, page = self._load(request, slug)
        revisions = page.revisions.select_related("created_by")[:KEEP_REVISIONS]
        return JsonResponse(
            {
                "revisions": [
                    {"id": r.id, "at": _when(r.created_at), "by": _person(r.created_by), "note": r.note, "current": i == 0 and page.published_at is not None}
                    for i, r in enumerate(revisions)
                ]
            }
        )

    def revision_view(self, request, slug, revision_id):
        schema, page = self._load(request, slug)
        revision = page.revisions.filter(id=revision_id).first()
        if revision is None:
            raise Http404
        doc = schema.complete(revision.data)
        return JsonResponse({"doc": doc, "uploads": self._uploads_for(schema, doc)})

    def preview_view(self, request, slug):
        schema, _ = self._load(request, slug)
        if not settings.CMS_SHARED_SECRET:
            raise Http404("Previews are not set up.")
        token = signing.dumps({"slug": slug}, salt=PREVIEW_SALT)
        return HttpResponseRedirect(f"{settings.FRONTEND_URL}/api/preview?token={token}")

    # ------------------------------------------------------------------ photographs
    def photos_view(self, request):
        if request.method == "POST":
            if not self.has_change_permission(request):
                raise PermissionDenied
            upload = request.FILES.get("file")
            if not upload:
                return JsonResponse({"error": "invalid", "message": "Choose a photograph to upload."}, status=400)
            try:
                asset = process_upload(upload, user=request.user, alt=request.POST.get("alt", ""))
            except ValidationError as exc:
                return JsonResponse({"error": "invalid", "message": exc.messages[0]}, status=400)
            return JsonResponse({"ok": True, "photo": _upload_json(asset)})
        if not self.has_view_permission(request):
            raise PermissionDenied
        uploads = MediaAsset.objects.select_related("uploaded_by")[:300]
        return JsonResponse({"uploads": [_upload_json(a) for a in uploads]})

    def photo_view(self, request, pk):
        if not self.has_change_permission(request):
            raise PermissionDenied
        asset = MediaAsset.objects.filter(pk=pk).first()
        if asset is None:
            raise Http404
        body = self._json_body(request)
        asset.alt = " ".join(strip_tags(str(body.get("alt", ""))).split())[:250]
        asset.save(update_fields=["alt"])
        revalidate.soon("pages")
        return JsonResponse({"ok": True, "photo": _upload_json(asset)})
