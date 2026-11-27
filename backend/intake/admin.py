import csv

from django.contrib import admin
from django.core.exceptions import PermissionDenied
from django.http import FileResponse, Http404, HttpResponse
from django.urls import path, reverse
from django.utils import timezone
from django.utils.html import format_html

from .models import ContactMessage, Enquiry, JobApplication, VisitRequest

EDITABLE_FIELDS = ["status", "internal_notes"]


def _csv_safe(value):
    """Stop spreadsheet apps treating user-supplied text as a formula."""
    text = "" if value is None else str(value)
    return "'" + text if text[:1] in ("=", "+", "-", "@", "\t", "\r") else text


class SubmissionAdmin(admin.ModelAdmin):
    """Submissions are records of what was sent: staff may only change the status and internal notes."""

    list_filter = ["status", "created_at"]
    date_hierarchy = "created_at"
    ordering = ["-created_at"]
    list_per_page = 50
    actions = ["export_csv", "mark_in_progress", "mark_closed"]
    export_exclude = ["resume"]

    def has_add_permission(self, request):
        return False

    def get_readonly_fields(self, request, obj=None):
        return [field.name for field in self.model._meta.fields if field.name not in EDITABLE_FIELDS]

    def get_fields(self, request, obj=None):
        names = [field.name for field in self.model._meta.fields if field.name not in ("id", *EDITABLE_FIELDS)]
        return EDITABLE_FIELDS + names

    @admin.action(description="Export selected to CSV", permissions=["view"])
    def export_csv(self, request, queryset):
        fields = [field for field in self.model._meta.fields if field.name not in self.export_exclude]
        response = HttpResponse(content_type="text/csv; charset=utf-8")
        filename = f"{self.model._meta.model_name}-{timezone.localtime():%Y%m%d-%H%M}.csv"
        response["Content-Disposition"] = f'attachment; filename="{filename}"'
        response.write("﻿")  # so Excel reads UTF-8 correctly
        writer = csv.writer(response)
        writer.writerow([field.verbose_name for field in fields])
        for obj in queryset.iterator():
            row = []
            for field in fields:
                value = getattr(obj, field.name)
                if field.name in ("created_at", "updated_at"):
                    value = timezone.localtime(value).strftime("%Y-%m-%d %H:%M")
                row.append(_csv_safe(value))
            writer.writerow(row)
        return response

    @admin.action(description="Mark selected as in progress", permissions=["change"])
    def mark_in_progress(self, request, queryset):
        updated = queryset.update(status=self.model.Status.IN_PROGRESS, updated_at=timezone.now())
        self.message_user(request, f"{updated} marked as in progress.")

    @admin.action(description="Mark selected as closed", permissions=["change"])
    def mark_closed(self, request, queryset):
        updated = queryset.update(status=self.model.Status.CLOSED, updated_at=timezone.now())
        self.message_user(request, f"{updated} marked as closed.")


@admin.register(Enquiry)
class EnquiryAdmin(SubmissionAdmin):
    list_display = ["name", "email", "phone", "grade", "topic", "status", "created_at"]
    list_filter = ["status", "topic", "residency", "created_at"]
    search_fields = ["name", "email", "phone", "message"]


@admin.register(VisitRequest)
class VisitRequestAdmin(SubmissionAdmin):
    list_display = ["name", "email", "phone", "preferred_date", "preferred_time", "status", "created_at"]
    list_filter = ["status", "preferred_time", "preferred_date", "created_at"]
    search_fields = ["name", "email", "phone", "message"]


@admin.register(ContactMessage)
class ContactMessageAdmin(SubmissionAdmin):
    list_display = ["first_name", "last_name", "email", "enquiry_type", "status", "created_at"]
    list_filter = ["status", "enquiry_type", "created_at"]
    search_fields = ["first_name", "last_name", "email", "phone", "message"]


@admin.register(JobApplication)
class JobApplicationAdmin(SubmissionAdmin):
    list_display = ["name", "email", "role", "status", "created_at", "resume_link"]
    list_filter = ["status", "role", "created_at"]
    search_fields = ["name", "email", "phone", "role", "cover_note"]

    def get_fields(self, request, obj=None):
        fields = [name for name in super().get_fields(request, obj) if name != "resume"]
        fields.insert(fields.index("resume_original_name"), "resume_link")
        return fields

    def get_readonly_fields(self, request, obj=None):
        return [*super().get_readonly_fields(request, obj), "resume_link"]

    @admin.display(description="Résumé")
    def resume_link(self, obj):
        if not obj.pk or not obj.resume:
            return "-"
        url = reverse("admin:intake_jobapplication_resume", args=[obj.pk])
        return format_html('<a href="{}">Download</a>', url)

    def get_urls(self):
        custom = [
            path(
                "<int:pk>/resume/",
                self.admin_site.admin_view(self.download_resume),
                name="intake_jobapplication_resume",
            ),
        ]
        return custom + super().get_urls()

    def download_resume(self, request, pk):
        """The only way to fetch a résumé: signed-in staff with permission to view applications."""
        application = self.get_object(request, pk)
        if application is None:
            raise Http404
        if not self.has_view_permission(request, application):
            raise PermissionDenied
        try:
            handle = application.resume.open("rb")
        except (FileNotFoundError, ValueError):
            raise Http404("The file is no longer on the server.")
        filename = application.resume_original_name or application.resume.name.rsplit("/", 1)[-1]
        response = FileResponse(handle, as_attachment=True, filename=filename, content_type="application/octet-stream")
        response["X-Content-Type-Options"] = "nosniff"
        response["Cache-Control"] = "private, no-store"
        return response
