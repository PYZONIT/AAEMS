"""Admin for lead management: the Leads list, a lead's page with its full history, and the history of every
follow-up by every member of staff. Imported by intake/admin.py."""

from datetime import timedelta

from django.contrib import admin, messages
from django.core.exceptions import PermissionDenied
from django.http import Http404, HttpResponseNotAllowed
from django.shortcuts import redirect
from django.urls import path, reverse
from django.utils import timezone
from django.utils.html import format_html
from django.utils.timesince import timesince

from config.admin_site import _initials
from config.reports import csv_response, xlsx_response

from .forms import FollowUpForm
from .leads import annotate_contacts, change_stage, export_table, log_assignment, person, record_contact
from .models import FollowUp, Lead

KIND_ICONS = {
    FollowUp.Kind.CALL: "phone",
    FollowUp.Kind.WHATSAPP: "message-circle",
    FollowUp.Kind.EMAIL: "mail",
    FollowUp.Kind.SMS: "message-square",
    FollowUp.Kind.MEETING: "users",
    FollowUp.Kind.NOTE: "pencil",
    FollowUp.Kind.SUBMISSION: "inbox",
    FollowUp.Kind.STAGE: "flag",
    FollowUp.Kind.ASSIGNED: "user",
    FollowUp.Kind.CREATED: "plus",
}


class FollowUpDueFilter(admin.SimpleListFilter):
    title = "next follow-up"
    parameter_name = "due"

    def lookups(self, request, model_admin):
        return [("now", "Due now"), ("overdue", "Overdue"), ("today", "Due today"), ("week", "In the next 7 days"), ("none", "No date set")]

    def queryset(self, request, queryset):
        today = timezone.localdate()
        open_leads = queryset.exclude(stage__in=Lead.CLOSED_STAGES)
        return {
            "now": lambda: open_leads.filter(next_follow_up__lte=today),
            "overdue": lambda: open_leads.filter(next_follow_up__lt=today),
            "today": lambda: open_leads.filter(next_follow_up=today),
            "week": lambda: open_leads.filter(next_follow_up__gt=today, next_follow_up__lte=today + timedelta(days=7)),
            "none": lambda: open_leads.filter(next_follow_up__isnull=True),
        }.get(self.value(), lambda: queryset)()


class StaffFilter(admin.SimpleListFilter):
    """Staff by name (not username), only those who appear in the list."""

    title = "staff"
    parameter_name = "staff"
    field = "staff"
    empty_label = "Website (automatic)"

    def lookups(self, request, model_admin):
        from django.contrib.auth import get_user_model

        ids = model_admin.model.objects.exclude(**{f"{self.field}__isnull": True}).values_list(self.field, flat=True)
        people = sorted(get_user_model().objects.filter(pk__in=ids), key=person)
        return [(str(u.pk), person(u)) for u in people] + [("none", self.empty_label)]

    def queryset(self, request, queryset):
        if self.value() == "none":
            return queryset.filter(**{f"{self.field}__isnull": True})
        if self.value():
            return queryset.filter(**{f"{self.field}_id": self.value()})
        return queryset


class AssignedFilter(StaffFilter):
    title = "assigned to"
    parameter_name = "assigned"
    field = "assigned_to"
    empty_label = "Unassigned"


class ContactFilter(admin.SimpleListFilter):
    title = "type"
    parameter_name = "type"

    def lookups(self, request, model_admin):
        return [("contacts", "Staff contacts only"), ("system", "Automatic entries")]

    def queryset(self, request, queryset):
        if self.value() == "contacts":
            return queryset.filter(kind__in=FollowUp.CONTACT_KINDS)
        if self.value() == "system":
            return queryset.filter(kind__in=FollowUp.SYSTEM_KINDS)
        return queryset


def _stage_pill(stage, label):
    return format_html('<span class="aa-pill aa-stage aa-stage--{}">{}</span>', stage, label)


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ["name", "contact", "stage_pill", "owner", "follow_up_count", "last_contact", "due"]
    list_filter = ["stage", FollowUpDueFilter, AssignedFilter, "source", "created_at"]
    search_fields = ["name", "email", "phone", "child_name", "grade"]
    list_select_related = ["assigned_to"]
    list_per_page = 50
    actions = ["assign_to_me", "export_xlsx", "export_csv"]
    change_form_template = "admin/intake/lead/change_form.html"

    def get_fieldsets(self, request, obj=None):
        fieldsets = [
            ("Family", {"fields": ["name", ("phone", "email"), ("child_name", "grade")]}),
            ("Pipeline", {"fields": [("stage", "assigned_to"), "next_follow_up", "lost_reason"]}),
            ("Where they came from", {"fields": ["source"] + (["created_at"] if obj else [])}),
        ]
        return fieldsets

    def get_readonly_fields(self, request, obj=None):
        return ["created_at"] if obj else []

    def formfield_for_dbfield(self, db_field, request, **kwargs):
        field = super().formfield_for_dbfield(db_field, request, **kwargs)
        if db_field.name == "assigned_to" and field is not None:
            # Choosing who looks after a family should not offer to add, edit or delete staff accounts
            for flag in ("can_add_related", "can_change_related", "can_delete_related", "can_view_related"):
                setattr(field.widget, flag, False)
        return field

    def get_changeform_initial_data(self, request):
        return {"assigned_to": request.user.pk, "next_follow_up": timezone.localdate(), "source": Lead.Source.PHONE}

    def get_queryset(self, request):
        return annotate_contacts(super().get_queryset(request))

    # ------------------------------------------------------------------ list columns
    @admin.display(description="Phone / email")
    def contact(self, obj):
        return format_html('{}<br><span class="aa-muted">{}</span>', obj.phone or "–", obj.email or "")

    @admin.display(description="Assigned to", ordering="assigned_to__first_name")
    def owner(self, obj):
        return person(obj.assigned_to) if obj.assigned_to else format_html('<span class="aa-muted">{}</span>', "Nobody")

    @admin.display(description="Stage", ordering="stage")
    def stage_pill(self, obj):
        return _stage_pill(obj.stage, obj.get_stage_display())

    @admin.display(description="Follow-ups", ordering="contact_count")
    def follow_up_count(self, obj):
        return format_html('<span class="aa-count">{}</span>', obj.contact_count)

    @admin.display(description="Last contact", ordering="last_contact_at")
    def last_contact(self, obj):
        if not obj.last_contact_at:
            return format_html('<span class="aa-muted">{}</span>', "Not yet")
        return f"{timesince(obj.last_contact_at).split(',')[0]} ago"

    @admin.display(description="Next follow-up", ordering="next_follow_up")
    def due(self, obj):
        if not obj.is_open or not obj.next_follow_up:
            return format_html('<span class="aa-muted">{}</span>', "–")
        today = timezone.localdate()
        if obj.next_follow_up < today:
            days = (today - obj.next_follow_up).days
            return format_html('<span class="aa-due aa-due--late">Overdue {} day{}</span>', days, "" if days == 1 else "s")
        if obj.next_follow_up == today:
            return format_html('<span class="aa-due aa-due--today">{}</span>', "Today")
        return f"{obj.next_follow_up.day} {obj.next_follow_up:%b}"

    # ------------------------------------------------------------------ saving: every change goes in the history
    def save_model(self, request, obj, form, change):
        before = Lead.objects.filter(pk=obj.pk).select_related("assigned_to").first() if change else None
        new_stage = obj.stage
        if before:
            obj.stage = before.stage  # change_stage below records the move
        if not obj.is_open or new_stage in Lead.CLOSED_STAGES:
            obj.next_follow_up = None
        super().save_model(request, obj, form, change)
        if before is None:
            FollowUp.objects.create(
                lead=obj, kind=FollowUp.Kind.CREATED, staff=request.user, note=f"Lead added ({obj.get_source_display()})"
            )
            if obj.assigned_to:
                log_assignment(obj, None, request.user)
            return
        change_stage(obj, new_stage, request.user, note=obj.lost_reason if new_stage == Lead.Stage.LOST else "")
        log_assignment(obj, before.assigned_to, request.user)

    # ------------------------------------------------------------------ actions
    @admin.action(description="Assign selected to me", permissions=["change"])
    def assign_to_me(self, request, queryset):
        count = 0
        for lead in queryset.select_related("assigned_to"):
            if lead.assigned_to_id != request.user.pk:
                previous = lead.assigned_to
                lead.assigned_to = request.user
                lead.save(update_fields=["assigned_to", "updated_at"])
                log_assignment(lead, previous, request.user)
                count += 1
        self.message_user(request, f"{count} lead{'s' if count != 1 else ''} assigned to you.")

    def _export_name(self):
        return f"aaems-leads-{timezone.localtime():%Y%m%d-%H%M}"

    @admin.action(description="Export selected to Excel", permissions=["view"])
    def export_xlsx(self, request, queryset):
        headers, rows = export_table(queryset)
        return xlsx_response([("Leads", headers, rows, [])], self._export_name())

    @admin.action(description="Export selected to CSV", permissions=["view"])
    def export_csv(self, request, queryset):
        headers, rows = export_table(queryset)
        return csv_response(headers, rows, self._export_name())

    # ------------------------------------------------------------------ the lead page: history + "log a follow-up"
    def get_urls(self):
        return [
            path("<int:pk>/follow-up/", self.admin_site.admin_view(self.log_follow_up), name="intake_lead_follow_up"),
        ] + super().get_urls()

    def can_log(self, request, lead):
        return self.has_change_permission(request, lead) and request.user.has_perm("intake.add_followup")

    def change_view(self, request, object_id, form_url="", extra_context=None):
        extra_context = dict(extra_context or {})
        lead = self.get_object(request, object_id)
        if lead is not None:
            extra_context.update(self.history_context(request, lead, extra_context.pop("follow_up_form", None)))
        return super().change_view(request, object_id, form_url, extra_context)

    def history_context(self, request, lead, form=None):
        entries = list(lead.follow_ups.select_related("staff"))
        contacts = [e for e in entries if e.is_contact]
        by_kind = {}
        for entry in contacts:
            by_kind[entry.get_kind_display()] = by_kind.get(entry.get_kind_display(), 0) + 1
        by_staff = {}
        for entry in contacts:
            by_staff[person(entry.staff)] = by_staff.get(person(entry.staff), 0) + 1
        submissions = []
        for related in (lead.enquiry_set, lead.visitrequest_set, lead.contactmessage_set):
            model = related.model
            if request.user.has_perm(f"intake.view_{model._meta.model_name}"):
                for item in related.all():
                    submissions.append(
                        {
                            "label": model._meta.verbose_name.capitalize(),
                            "created": item.created_at,
                            "status": item.status,
                            "status_label": item.get_status_display(),
                            "url": reverse(f"admin:intake_{model._meta.model_name}_change", args=[item.pk]),
                        }
                    )
        submissions.sort(key=lambda s: s["created"], reverse=True)
        digits = lead.phone_digits
        return {
            "lead": lead,
            "history": [
                {
                    "entry": e,
                    "icon": KIND_ICONS.get(e.kind, "file-text"),
                    "who": person(e.staff),
                    "system": e.kind in FollowUp.SYSTEM_KINDS,
                }
                for e in entries
            ],
            "contact_total": len(contacts),
            "contact_by_kind": sorted(by_kind.items(), key=lambda kv: -kv[1]),
            "contact_by_staff": sorted(by_staff.items(), key=lambda kv: -kv[1]),
            "last_contact": contacts[0] if contacts else None,
            "lead_submissions": submissions,
            "follow_up_form": form or (FollowUpForm(lead=lead) if self.can_log(request, lead) else None),
            "follow_up_url": reverse("admin:intake_lead_follow_up", args=[lead.pk]),
            "tel": f"tel:+91{digits}" if len(digits) == 10 else (f"tel:{lead.phone}" if lead.phone else ""),
            "whatsapp": f"https://wa.me/91{digits}" if len(digits) == 10 else "",
            "stage_pill": _stage_pill(lead.stage, lead.get_stage_display()),
            "initials": _initials(lead.name),
        }

    def log_follow_up(self, request, pk):
        if request.method != "POST":
            return HttpResponseNotAllowed(["POST"])
        lead = self.get_object(request, str(pk))
        if lead is None:
            raise Http404
        if not self.can_log(request, lead):
            raise PermissionDenied
        form = FollowUpForm(request.POST, lead=lead)
        if not form.is_valid():
            request.method = "GET"  # show the lead page again, with the errors, without touching the lead form
            return self.change_view(request, str(pk), extra_context={"follow_up_form": form})
        data = form.cleaned_data
        if data["stage"] == Lead.Stage.LOST:
            lead.lost_reason = data["note"].strip()[:200]
            lead.save(update_fields=["lost_reason", "updated_at"])
        record_contact(
            lead,
            request.user,
            kind=data["kind"],
            outcome=data["outcome"],
            note=data["note"].strip(),
            happened_at=data["happened_at"],
            next_follow_up=data["next_follow_up"],
            stage=data["stage"] or None,
        )
        messages.success(request, f"{FollowUp.Kind(data['kind']).label} logged for {lead}.")
        return redirect(reverse("admin:intake_lead_change", args=[lead.pk]) + "#history")


@admin.register(FollowUp)
class FollowUpAdmin(admin.ModelAdmin):
    """Every follow-up by every member of staff. History is kept as it happened: nobody edits it."""

    list_display = ["happened_at", "lead_link", "kind_label", "outcome", "staff_name", "short_note"]
    list_filter = [ContactFilter, StaffFilter, "kind", "outcome", "happened_at"]
    search_fields = ["lead__name", "lead__phone", "lead__email", "note"]
    date_hierarchy = "happened_at"
    list_select_related = ["lead", "staff"]
    list_per_page = 100
    actions = ["export_xlsx", "export_csv"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return request.user.is_superuser

    @admin.display(description="Lead", ordering="lead__name")
    def lead_link(self, obj):
        return format_html('<a href="{}">{}</a>', reverse("admin:intake_lead_change", args=[obj.lead_id]) + "#history", obj.lead)

    @admin.display(description="What", ordering="kind")
    def kind_label(self, obj):
        css = "contact" if obj.is_contact else "system"
        return format_html('<span class="aa-kind aa-kind--{}">{}</span>', css, obj.get_kind_display())

    @admin.display(description="Staff", ordering="staff__username")
    def staff_name(self, obj):
        return person(obj.staff)

    @admin.display(description="Notes")
    def short_note(self, obj):
        text = " ".join(obj.note.split())
        return text[:90] + ("…" if len(text) > 90 else "")

    def _export(self, queryset):
        from config.reports import table

        return table(FollowUp, queryset.select_related("lead", "staff"))

    @admin.action(description="Export selected to Excel", permissions=["view"])
    def export_xlsx(self, request, queryset):
        headers, rows = self._export(queryset)
        return xlsx_response([("Follow-ups", headers, rows, [])], f"aaems-follow-ups-{timezone.localtime():%Y%m%d-%H%M}")

    @admin.action(description="Export selected to CSV", permissions=["view"])
    def export_csv(self, request, queryset):
        headers, rows = self._export(queryset)
        return csv_response(headers, rows, f"aaems-follow-ups-{timezone.localtime():%Y%m%d-%H%M}")
