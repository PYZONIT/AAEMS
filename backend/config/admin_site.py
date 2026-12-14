"""The AAEMS admin: Django's admin with the school's own sidebar, dashboard and theme.

Only presentation changes here. Permissions, URLs and every ModelAdmin behave exactly as in stock
Django: the navigation and the dashboard are built from what the signed-in user may already see.
"""

from datetime import timedelta
from itertools import chain

from urllib.parse import urlencode

from django.contrib import admin
from django.contrib.admin.models import LogEntry
from django.db.models import Case, Count, IntegerField, When
from django.template.response import TemplateResponse
from django.urls import NoReverseMatch, path, reverse
from django.utils import timezone

# Sidebar groups, in order. Each entry: (app_label, model object_name, icon, label shown).
NAV_GROUPS = [
    (
        "Admissions",
        [
            ("intake", "Lead", "target", "Leads"),
            ("intake", "FollowUp", "history", "Follow-up history"),
        ],
    ),
    (
        "Careers",
        [
            ("intake", "JobApplication", "briefcase", "Job applications"),
        ],
    ),
    (
        "Website content",
        [
            ("cms", "Page", "layout", "Website pages"),
            ("cms", "SiteSettings", "settings", "Admissions status"),
            ("cms", "Event", "calendar", "Calendar"),
            ("cms", "Vacancy", "clipboard", "Vacancies"),
            ("cms", "GalleryImage", "image", "Gallery"),
            ("cms", "Facility", "building", "Facilities"),
            ("cms", "FAQ", "help", "FAQs"),
            ("cms", "MediaAsset", "upload", "Uploaded photos"),
        ],
    ),
    (
        "Access",
        [
            ("auth", "User", "user", "Users"),
            ("auth", "Group", "users", "Groups"),
        ],
    ),
]

# Website forms from families. Each one is attached to a lead (intake.leads), so staff work from Leads:
# these lists are left out of the sidebar, and their pages count as part of Leads. They are still reached
# from each lead's page, from search, and in Reports.
FAMILY_FORMS = {("intake", "Enquiry"), ("intake", "VisitRequest"), ("intake", "ContactMessage")}

SUBMISSION_TYPES = [
    # (model path, label, short label, icon, tone used for avatars and chips)
    ("intake.Enquiry", "Enquiries", "Enquiry", "inbox", "forest"),
    ("intake.VisitRequest", "Visit requests", "Visit", "calendar-check", "gold"),
    ("intake.ContactMessage", "Contact messages", "Message", "mail", "sage"),
    ("intake.JobApplication", "Job applications", "Application", "briefcase", "ink"),
]

CHART_DAYS = 30
SPARK_DAYS = 14


def _model(path):
    from django.apps import apps

    return apps.get_model(path)


def _url(name, *args):
    try:
        return reverse(name, args=args)
    except NoReverseMatch:
        return None


def _nice_ceiling(value):
    """Round an axis maximum up to 4, 6, 8, 10, 20, 40, 60, 80, 100, 200 … so the middle tick (top / 2) is a
    whole number that sits exactly on the middle gridline."""
    magnitude = 1
    while True:
        for step in (4, 6, 8, 10) if magnitude == 1 else (2, 4, 6, 8, 10):
            if step * magnitude >= value:
                return step * magnitude
        magnitude *= 10


def _initials(name):
    words = [w for w in name.replace("[", " ").replace("]", " ").split() if w[:1].isalpha()]
    if not words:
        return "?"
    return (words[0][0] + (words[-1][0] if len(words) > 1 else "")).upper()


def _daily_counts(source, start, days, field="created_at"):
    """Rows per local day from `start`, as a list of `days` numbers. `source` is a model or a queryset."""
    queryset = source.objects.all() if hasattr(source, "objects") else source
    day = f"{field}__date"
    # order_by() clears the default ordering, which would otherwise split the GROUP BY per timestamp
    rows = queryset.filter(**{f"{day}__gte": start}).order_by().values(day).annotate(n=Count("id"))
    by_day = {row[day]: row["n"] for row in rows}
    return [by_day.get(start + timedelta(days=i), 0) for i in range(days)]


def _sparkline(counts, width=120, height=36, pad=3):
    """Points for a small trend line in a fixed pixel box (so the stroke stays 2px wide)."""
    top = max(max(counts), 1)
    step = (width - 2 * pad) / (len(counts) - 1)
    points = [
        (round(pad + i * step, 1), round(height - pad - c / top * (height - 2 * pad), 1)) for i, c in enumerate(counts)
    ]
    base = height - pad
    return {
        "width": width,
        "height": height,
        "line": " ".join(f"{x},{y}" for x, y in points),
        "area": f"M{points[0][0]},{base} L" + " L".join(f"{x},{y}" for x, y in points) + f" L{points[-1][0]},{base} Z",
        "end_x": points[-1][0],
        "end_y": points[-1][1],
    }


def _change(current, previous, unit="last week"):
    """A change worded for people. Not coloured good/bad: more enquiries is not a problem."""
    diff = current - previous
    if diff == 0:
        return {"dir": "flat", "text": f"same as {unit}"}
    if previous and unit != "last week":
        amount = f"{round(abs(diff) / previous * 100)}%"
    else:
        amount = str(abs(diff))
    return {"dir": "up" if diff > 0 else "down", "text": f"{amount} {'more' if diff > 0 else 'fewer'} than {unit}"}


def _submitter(obj):
    name = getattr(obj, "name", None)
    if name:
        return name
    return f"{getattr(obj, 'first_name', '')} {getattr(obj, 'last_name', '')}".strip() or obj.email


NAV_ICONS = {(app, name): icon for _title, entries in NAV_GROUPS for app, name, icon, _label in entries}


class AAEMSAdminSite(admin.AdminSite):
    site_header = "AAEMS website administration"
    site_title = "AAEMS CMS"
    index_title = "Dashboard"
    # The school's own sidebar replaces Django's (see templates/admin/base_site.html).
    enable_nav_sidebar = False

    # ------------------------------------------------------------------ navigation
    def each_context(self, request):
        context = super().each_context(request)
        if context.get("has_permission"):
            context["aaems_nav"] = self._navigation(request, context["available_apps"])
            context["aaems_user_role"] = self._role(request.user)
        return context

    def _role(self, user):
        if user.is_superuser:
            return "Administrator"
        groups = list(user.groups.values_list("name", flat=True))
        return ", ".join(groups) if groups else "Staff"

    def _navigation(self, request, available_apps):
        models = {}
        for app in available_apps:
            for model in app["models"]:
                models[(app["app_label"], model["object_name"])] = model

        new_counts = self._new_submission_counts(request)
        current_path = request.path
        lead_model = models.get(("intake", "Lead"))
        on_family_form = lead_model and any(
            current_path.startswith(m["admin_url"]) for key, m in models.items() if key in FAMILY_FORMS and m.get("admin_url")
        )
        groups, placed = [], set()
        for title, entries in NAV_GROUPS:
            items = []
            for app_label, object_name, icon, label in entries:
                model = models.get((app_label, object_name))
                if not model or not model.get("admin_url"):
                    continue
                placed.add((app_label, object_name))
                items.append(
                    {
                        "label": label,
                        "icon": icon,
                        "url": model["admin_url"],
                        "active": current_path.startswith(model["admin_url"])
                        or (object_name == "Lead" and on_family_form),
                        "badge": new_counts.get(f"{app_label}.{object_name}"),
                        "badge_title": "follow-ups due" if object_name == "Lead" else "new",
                    }
                )
            if items:
                groups.append({"title": title, "items": items})

        # Anything registered later that the map above does not know still shows up.
        extra = [
            {"label": m["name"], "icon": "file-text", "url": m["admin_url"], "active": current_path.startswith(m["admin_url"])}
            for key, m in models.items()
            if key not in placed and m.get("admin_url") and not (key in FAMILY_FORMS and lead_model)
        ]
        if extra:
            groups.append({"title": "More", "items": extra})
        from config.reports import has_reports

        reports_url = reverse("admin:reports", current_app=self.name)
        return {
            "groups": groups,
            "dashboard_active": current_path == reverse("admin:index"),
            "reports_url": reports_url if has_reports(request.user) else None,
            "reports_active": current_path.startswith(reports_url),
        }

    def _new_submission_counts(self, request):
        counts = {}
        for model_path, *_ in SUBMISSION_TYPES:
            model = _model(model_path)
            if request.user.has_perm(f"{model._meta.app_label}.view_{model._meta.model_name}"):
                counts[model_path] = model.objects.filter(status="new").count() or None
        if request.user.has_perm("intake.view_lead"):
            for app_label, object_name in FAMILY_FORMS:
                counts.pop(f"{app_label}.{object_name}", None)
        if request.user.has_perm("intake.view_lead"):
            Lead = _model("intake.Lead")
            counts["intake.Lead"] = (
                Lead.objects.exclude(stage__in=Lead.CLOSED_STAGES)
                .filter(next_follow_up__lte=timezone.localdate())
                .count()
                or None
            )
        return counts

    # ------------------------------------------------------------------ search
    def get_urls(self):
        from config import reports

        return [
            path("search/", self.admin_view(self.search), name="search"),
            path("reports/", self.admin_view(lambda request: reports.report_view(self, request)), name="reports"),
            path(
                "reports/download/<slug:kind>/<slug:fmt>/",
                self.admin_view(lambda request, kind, fmt: reports.download_view(self, request, kind, fmt)),
                name="reports_download",
            ),
        ] + super().get_urls()

    def search(self, request):
        """One search box for everything the user may view. Runs each ModelAdmin's own search."""
        query = request.GET.get("q", "").strip()[:100]
        groups = []
        if query:
            for model, model_admin in self._registry.items():
                if not model_admin.search_fields or not model_admin.has_view_permission(request):
                    continue
                queryset, may_have_duplicates = model_admin.get_search_results(
                    request, model_admin.get_queryset(request), query
                )
                if may_have_duplicates:
                    queryset = queryset.distinct()
                total = queryset.count()
                if not total:
                    continue
                meta = model._meta
                prefix = f"admin:{meta.app_label}_{meta.model_name}"
                groups.append(
                    {
                        "name": meta.verbose_name_plural.capitalize(),
                        "icon": NAV_ICONS.get((meta.app_label, meta.object_name), "file-text"),
                        "total": total,
                        "items": [
                            {"label": str(obj), "url": reverse(f"{prefix}_change", args=[obj.pk], current_app=self.name)}
                            for obj in queryset[:6]
                        ],
                        "all_url": reverse(f"{prefix}_changelist", current_app=self.name) + "?" + urlencode({"q": query}),
                    }
                )
        context = {
            **self.each_context(request),
            "title": "Search",
            "q": query,
            "groups": groups,
            "total": sum(g["total"] for g in groups),
        }
        return TemplateResponse(request, "admin/aaems/search.html", context)

    # ------------------------------------------------------------------ dashboard
    def index(self, request, extra_context=None):
        extra_context = {**(extra_context or {}), "dashboard": self._dashboard(request)}
        return super().index(request, extra_context)

    def _lead_panels(self, user, today):
        """Follow-ups due (the signed-in user's own first) and the pipeline by stage."""
        Lead = _model("intake.Lead")
        open_leads = Lead.objects.exclude(stage__in=Lead.CLOSED_STAGES)
        due = (
            open_leads.filter(next_follow_up__lte=today)
            .select_related("assigned_to")
            .annotate(mine=Case(When(assigned_to=user, then=0), default=1, output_field=IntegerField()))
            .order_by("mine", "next_follow_up", "-created_at")
        )
        changelist = reverse("admin:intake_lead_changelist")
        stage_counts = dict(Lead.objects.order_by().values_list("stage").annotate(n=Count("id")))
        top = max(stage_counts.values(), default=0) or 1
        return {
            "leads_due": [
                {
                    "lead": lead,
                    "late_days": (today - lead.next_follow_up).days,
                    "url": reverse("admin:intake_lead_change", args=[lead.pk]),
                    "mine": lead.assigned_to_id == user.pk,
                    "initials": _initials(lead.name),
                }
                for lead in due[:6]
            ],
            "leads_due_total": due.count(),
            "leads_due_url": f"{changelist}?due=now",
            "leads_url": changelist,
            "leads_add_url": reverse("admin:intake_lead_add") if user.has_perm("intake.add_lead") else None,
            "pipeline": [
                {
                    "key": key,
                    "label": label,
                    "count": stage_counts.get(key, 0),
                    "width": round(stage_counts.get(key, 0) / top * 100),
                    "url": f"{changelist}?stage__exact={key}",
                }
                for key, label in Lead.Stage.choices
            ],
            "leads_open": sum(n for stage, n in stage_counts.items() if stage not in Lead.CLOSED_STAGES),
        }

    def _dashboard(self, request):
        user = request.user
        now = timezone.localtime()
        today = now.date()
        hour = now.hour
        greeting = "Good morning" if hour < 12 else "Good afternoon" if hour < 17 else "Good evening"

        data = {
            "greeting": greeting,
            "name": user.get_short_name() or user.first_name or user.get_username(),
            "today": today,
        }

        # --- Submissions: tiles, inbox, chart (only the types this user may view)
        visible = []
        for model_path, label, short, icon, tone in SUBMISSION_TYPES:
            model = _model(model_path)
            meta = model._meta
            if not user.has_perm(f"{meta.app_label}.view_{meta.model_name}"):
                continue
            changelist = _url(f"admin:{meta.app_label}_{meta.model_name}_changelist")
            visible.append((model, label, short, icon, tone, changelist))

        spark_start = today - timedelta(days=SPARK_DAYS - 1)
        has_leads = user.has_perm("intake.view_lead")
        # With leads, families are handled there; only job applications stay a reply-to list here.
        replies = [v for v in visible if not (has_leads and (v[0]._meta.app_label, v[0]._meta.object_name) in FAMILY_FORMS)]

        def tile(label, icon, tone, value, unit, daily, url, week_label="this week"):
            this_week, last_week = sum(daily[7:]), sum(daily[:7])
            return {
                "label": label,
                "icon": icon,
                "tone": tone,
                "value": value,
                "unit": unit,
                "week": this_week,
                "week_label": week_label,
                "change": _change(this_week, last_week),
                "spark": _sparkline(daily),
                "spark_label": f"{label} per day, last {SPARK_DAYS} days: " + ", ".join(map(str, daily)),
                "url": url,
            }

        tiles = []
        if has_leads:
            Lead = _model("intake.Lead")
            FollowUp = _model("intake.FollowUp")
            leads_url = _url("admin:intake_lead_changelist")
            open_leads = Lead.objects.exclude(stage__in=Lead.CLOSED_STAGES)
            due = open_leads.filter(next_follow_up__lte=today).count()
            waiting = open_leads.filter(stage=Lead.Stage.NEW).count()
            visits = open_leads.filter(stage=Lead.Stage.VISIT_SCHEDULED).count()
            contacts = FollowUp.objects.filter(kind__in=FollowUp.CONTACT_KINDS)
            visit_entries = FollowUp.objects.filter(kind=FollowUp.Kind.STAGE, note__contains="→ Visit scheduled")
            tiles += [
                tile("New leads", "target", "forest", waiting, "not contacted yet",
                     _daily_counts(Lead, spark_start, SPARK_DAYS), f"{leads_url}?stage__exact=new", "new this week"),
                tile("Follow-ups", "history", "gold", due, "due today",
                     _daily_counts(contacts, spark_start, SPARK_DAYS, "happened_at"), f"{leads_url}?due=now", "done this week"),
                tile("Campus visits", "calendar-check", "sage", visits, "visits scheduled",
                     _daily_counts(visit_entries, spark_start, SPARK_DAYS, "happened_at"),
                     f"{leads_url}?stage__exact=visit_scheduled", "booked this week"),
            ]
            data["follow_ups_due"] = due
            data["follow_ups_url"] = f"{leads_url}?due=now"
        for model, label, _short, icon, tone, changelist in replies:
            new = model.objects.filter(status="new").count()
            tiles.append(
                tile(label, icon, tone, new, "awaiting reply", _daily_counts(model, spark_start, SPARK_DAYS),
                     f"{changelist}?status__exact=new" if new else changelist)
            )
        data["tiles"] = tiles
        data["total_new"] = sum(model.objects.filter(status="new").count() for model, *_ in replies)
        data["review_url"] = next(
            (f"{c}?status__exact=new" for model, *_rest, c in replies if model.objects.filter(status="new").exists()), None
        )
        data["only_applications"] = bool(replies) and all(
            model._meta.object_name == "JobApplication" for model, *_ in replies
        )

        inbox = sorted(
            chain.from_iterable(
                [
                    {
                        "kind": short,
                        "icon": icon,
                        "tone": tone,
                        "who": _submitter(obj),
                        "initials": _initials(_submitter(obj)),
                        "detail": getattr(obj, "topic", "") or getattr(obj, "role", "")
                        or getattr(obj, "enquiry_type", "") or getattr(obj, "grade", ""),
                        "email": obj.email,
                        "created": obj.created_at,
                        "url": _url(f"admin:{model._meta.app_label}_{model._meta.model_name}_change", obj.pk),
                    }
                    for obj in model.objects.filter(status="new").order_by("-created_at")[:8]
                ]
                for model, _label, short, icon, tone, _url_ in replies
            ),
            key=lambda item: item["created"],
            reverse=True,
        )[:8]
        data["inbox"] = inbox
        data["show_inbox"] = bool(replies)

        if visible:
            start = today - timedelta(days=CHART_DAYS - 1)
            per_day = {}
            previous_total = 0
            for model, *_ in visible:
                for i, n in enumerate(_daily_counts(model, start, CHART_DAYS)):
                    day = start + timedelta(days=i)
                    per_day[day] = per_day.get(day, 0) + n
                previous_total += model.objects.filter(
                    created_at__date__gte=start - timedelta(days=CHART_DAYS), created_at__date__lt=start
                ).count()
            days = [start + timedelta(days=i) for i in range(CHART_DAYS)]
            peak = max(per_day.values(), default=0)
            top = _nice_ceiling(peak)
            total = sum(per_day.values())
            data["chart"] = {
                "total": total,
                "change": _change(total, previous_total, "the 30 days before") if previous_total or total else None,
                "peak": peak,
                "top": top,
                "ticks": [top, top // 2, 0],
                "bars": [
                    {
                        "date": day,
                        "count": per_day.get(day, 0),
                        "height": round(per_day.get(day, 0) / top * 100, 2),
                        "label": i in (0, 7, 14, 21) or i == CHART_DAYS - 1,
                        "today": day == today,
                    }
                    for i, day in enumerate(days)
                ],
            }

        # --- Website content
        SiteSettings = _model("cms.SiteSettings")
        Event = _model("cms.Event")
        Vacancy = _model("cms.Vacancy")
        GalleryImage = _model("cms.GalleryImage")
        Facility = _model("cms.Facility")
        FAQ = _model("cms.FAQ")
        Page = _model("cms.Page")

        if user.has_perm("cms.view_sitesettings"):
            settings_obj = SiteSettings.objects.first()
            data["admissions"] = {
                "open": bool(settings_obj and settings_obj.admissions_open),
                "notice": settings_obj.admissions_notice if settings_obj else "",
                "url": _url("admin:cms_sitesettings_change", settings_obj.pk) if settings_obj else None,
                "can_change": user.has_perm("cms.change_sitesettings"),
            }

        if user.has_perm("cms.view_event"):
            data["events"] = list(Event.objects.filter(start_date__gte=today).order_by("start_date", "id")[:5])
            data["events_url"] = _url("admin:cms_event_changelist")
            data["show_events"] = True

        content = []
        for perm, model, label, icon, count in [
            # Drafts someone saved but nobody has published yet: easy to forget
            ("cms.view_page", Page, "Unpublished drafts", "layout", lambda: Page.objects.filter(draft__isnull=False).count()),
            ("cms.view_galleryimage", GalleryImage, "Gallery photos", "image", None),
            ("cms.view_facility", Facility, "Facilities", "building", None),
            ("cms.view_vacancy", Vacancy, "Open vacancies", "clipboard", lambda: Vacancy.objects.filter(is_open=True).count()),
            ("cms.view_event", Event, "Upcoming dates", "calendar", lambda: Event.objects.filter(start_date__gte=today).count()),
            ("cms.view_faq", FAQ, "FAQs", "help", None),
        ]:
            if user.has_perm(perm):
                meta = model._meta
                content.append(
                    {
                        "label": label,
                        "icon": icon,
                        "count": count() if count else model.objects.count(),
                        "url": _url(f"admin:{meta.app_label}_{meta.model_name}_changelist"),
                    }
                )
        data["content"] = content

        actions = []
        for perm, name, label, icon in [
            ("cms.change_page", "admin:cms_page_changelist", "Edit a website page", "layout"),
            ("cms.add_event", "admin:cms_event_add", "Add a calendar date", "calendar"),
            ("cms.add_galleryimage", "admin:cms_galleryimage_add", "Upload a photo", "image"),
            ("cms.add_vacancy", "admin:cms_vacancy_add", "Post a vacancy", "clipboard"),
            ("cms.add_faq", "admin:cms_faq_add", "Add an FAQ", "help"),
        ]:
            if user.has_perm(perm):
                actions.append({"label": label, "icon": icon, "url": _url(name)})
        data["actions"] = actions

        if user.has_perm("intake.view_lead"):
            data.update(self._lead_panels(user, today))

        data["activity"] = list(
            LogEntry.objects.filter(user=user).select_related("content_type").order_by("-action_time")[:6]
        )
        return data
