"""Reports: what came in through the website over a period, and downloads of it (Excel or CSV).

Everything here is limited to what the signed-in user may already view in the admin: a Content editor
sees and downloads website content only, the Admissions office sees and downloads submissions only.
"""

import csv
import json
import logging
from calendar import monthrange
from datetime import date, datetime, timedelta
from io import BytesIO

from django.core.exceptions import PermissionDenied
from django.db.models import Count
from django.db.models.fields.files import FieldFile
from django.http import Http404, HttpResponse
from django.template.response import TemplateResponse
from django.urls import reverse
from django.utils import timezone
from django.utils.dateparse import parse_date
from django.utils.http import urlencode
from django.utils.text import capfirst

logger = logging.getLogger(__name__)

# (slug, model, label, icon, breakdowns shown on the page: (field, title))
SUBMISSIONS = [
    ("enquiries", "intake.Enquiry", "Enquiries", "inbox", [("topic", "By topic"), ("grade", "By grade"), ("residency", "By residency")]),
    ("visits", "intake.VisitRequest", "Visit requests", "calendar-check", [("preferred_time", "By preferred time"), ("grade", "By grade")]),
    ("messages", "intake.ContactMessage", "Contact messages", "mail", [("enquiry_type", "By enquiry type")]),
    ("applications", "intake.JobApplication", "Job applications", "briefcase", [("role", "By role")]),
]
# Website content: downloaded whole (no period)
CONTENT = [
    ("events", "cms.Event", "Calendar dates", "calendar"),
    ("vacancies", "cms.Vacancy", "Vacancies", "clipboard"),
    ("faqs", "cms.FAQ", "FAQs", "help"),
    ("facilities", "cms.Facility", "Facilities", "building"),
    ("gallery", "cms.GalleryImage", "Gallery photos", "image"),
]
# Never exported: résumé files live in private storage (the original file name is exported instead)
EXCLUDED_FIELDS = {"resume", "phone_digits"}

PERIODS = [
    ("7d", "Last 7 days"),
    ("30d", "Last 30 days"),
    ("month", "This month"),
    ("school_year", "This school year"),
    ("year", "This year"),
    ("all", "All time"),
]
STATUSES = [("new", "New"), ("in_progress", "In progress"), ("closed", "Closed")]
BREAKDOWN_ROWS = 6
DAILY_LIMIT = 62  # longer periods are charted by month


def _model(path):
    from django.apps import apps

    return apps.get_model(path)


def _may_view(user, model):
    return user.has_perm(f"{model._meta.app_label}.view_{model._meta.model_name}")


def visible_submissions(user):
    return [(slug, _model(path), label, icon, breakdowns) for slug, path, label, icon, breakdowns in SUBMISSIONS
            if _may_view(user, _model(path))]


def visible_content(user):
    return [(slug, _model(path), label, icon) for slug, path, label, icon in CONTENT if _may_view(user, _model(path))]


def lead_access(user):
    """Which lead downloads the user may have: "leads", "follow-ups" (or neither)."""
    access = []
    if _may_view(user, _model("intake.Lead")):
        access.append("leads")
    if _may_view(user, _model("intake.FollowUp")):
        access.append("follow-ups")
    return access


def has_reports(user):
    return bool(visible_submissions(user) or visible_content(user) or lead_access(user))


def _leads_in(start, end):
    Lead = _model("intake.Lead")
    return Lead.objects.filter(created_at__date__gte=start, created_at__date__lte=end)


def _contacts_in(start, end):
    FollowUp = _model("intake.FollowUp")
    return FollowUp.objects.filter(
        kind__in=FollowUp.CONTACT_KINDS, happened_at__date__gte=start, happened_at__date__lte=end
    )


def staff_activity(start, end):
    """Follow-ups per member of staff in the period: one row each, with a count per kind of contact."""
    from django.contrib.auth import get_user_model

    from config.admin_site import _initials

    FollowUp = _model("intake.FollowUp")
    kinds = list(FollowUp.CONTACT_KINDS)
    contacts = _contacts_in(start, end).order_by()
    per_kind = contacts.values_list("staff", "kind").annotate(n=Count("id"))
    families = dict(contacts.values_list("staff").annotate(n=Count("lead", distinct=True)))
    people = {u.pk: u for u in get_user_model().objects.filter(pk__in=[k for k in families if k])}
    rows = {}
    for staff_id, kind, n in per_kind:
        row = rows.setdefault(staff_id, dict.fromkeys(kinds, 0))
        row[kind] = n
    result = []
    for staff_id, counts in rows.items():
        user = people.get(staff_id)
        result.append(
            {
                "name": (user.get_full_name() or user.get_username()) if user else "Former staff",
                "initials": _initials((user.get_full_name() or user.get_username()) if user else "Former staff"),
                "counts": [counts[k] for k in kinds],
                "total": sum(counts.values()),
                "families": families.get(staff_id, 0),
            }
        )
    result.sort(key=lambda r: (-r["total"], r["name"]))
    return [FollowUp.Kind(k).label for k in kinds], result


def _duration(hours):
    if hours is None:
        return None
    if hours < 1:
        return "under 1 hour"
    if hours < 36:
        n = round(hours)
        return f"{n} hour" + ("" if n == 1 else "s")
    days = round(hours / 24)
    return f"{days} day" + ("" if days == 1 else "s")


def lead_summary(start, end):
    from django.db.models import Min, Q

    FollowUp = _model("intake.FollowUp")
    Lead = _model("intake.Lead")
    leads = _leads_in(start, end).annotate(
        first_contact=Min("follow_ups__happened_at", filter=Q(follow_ups__kind__in=FollowUp.CONTACT_KINDS))
    )
    created = admitted = lost = waiting = 0
    hours = []
    for lead in leads:
        created += 1
        admitted += lead.stage == Lead.Stage.ADMITTED
        lost += lead.stage == Lead.Stage.LOST
        if lead.first_contact:
            hours.append(max((lead.first_contact - lead.created_at).total_seconds() / 3600, 0))
        elif lead.is_open:
            waiting += 1
    return {
        "created": created,
        "admitted": admitted,
        "lost": lost,
        "conversion": round(admitted / created * 100) if created else None,
        "first_response": _duration(sum(hours) / len(hours) if hours else None),
        "not_contacted": waiting,
        "contacts": _contacts_in(start, end).count(),
    }


# ---------------------------------------------------------------------------- period
def resolve_period(params, earliest=None):
    """The period asked for in the query string, as (key, start, end). Dates are local and inclusive."""
    today = timezone.localdate()
    key = params.get("period") or "30d"
    start = end = None
    if key == "custom":
        try:
            start = parse_date(params.get("from") or "")
            end = parse_date(params.get("to") or "")
        except ValueError:  # a well-formed but impossible date, such as 2026-02-30
            start = end = None
        if not start or not end:
            key = "30d"
        elif start > end:
            start, end = end, start
    if key != "custom":
        end = today
        if key == "7d":
            start = today - timedelta(days=6)
        elif key == "month":
            start = today.replace(day=1)
        elif key == "school_year":  # the school year starts in June
            start = date(today.year if today.month >= 6 else today.year - 1, 6, 1)
        elif key == "year":
            start = date(today.year, 1, 1)
        elif key == "all":
            start = min(earliest or today, today)
        else:
            key, start = "30d", today - timedelta(days=29)
    return key, start, end


def earliest_date(submissions):
    """The local date of the first submission the user may see (where "All time" starts)."""
    firsts = [
        model.objects.order_by("created_at").values_list("created_at", flat=True).first()
        for _slug, model, *_ in submissions
    ]
    firsts = [timezone.localtime(f).date() for f in firsts if f]
    return min(firsts, default=None)


def _format_day(day, with_year=False):
    return f"{day.day} {day:%b}" + (f" {day.year}" if with_year else "")


def period_label(start, end):
    if start == end:
        return _format_day(start, True)
    return f"{_format_day(start, start.year != end.year)} – {_format_day(end, True)}"


def _in_period(queryset, start, end):
    return queryset.filter(created_at__date__gte=start, created_at__date__lte=end)


def period_query(key, start, end):
    params = {"period": key}
    if key == "custom":
        params.update({"from": start.isoformat(), "to": end.isoformat()})
    return urlencode(params)


# ---------------------------------------------------------------------------- page
def _nice_top(value):
    from config.admin_site import _nice_ceiling

    return _nice_ceiling(value)


def _chart(visible, start, end, today):
    days = (end - start).days + 1
    counts = {}
    for _slug, model, *_ in visible:
        rows = _in_period(model.objects.order_by(), start, end).values("created_at__date").annotate(n=Count("id"))
        for row in rows:
            counts[row["created_at__date"]] = counts.get(row["created_at__date"], 0) + row["n"]

    if days <= DAILY_LIMIT:
        buckets = [(start + timedelta(days=i),) * 2 for i in range(days)]
        unit = "day"
    else:
        buckets, cursor = [], start.replace(day=1)
        while cursor <= end:
            last = cursor.replace(day=monthrange(cursor.year, cursor.month)[1])
            buckets.append((max(cursor, start), min(last, end)))
            cursor = last + timedelta(days=1)
        unit = "month"

    values = [sum(n for day, n in counts.items() if first <= day <= last) for first, last in buckets]
    top = _nice_top(max(values, default=0))
    step = max(1, round(len(buckets) / 5))
    bars = []
    for i, ((first, last), value) in enumerate(zip(buckets, values)):
        if unit == "day":
            tip, axis = f"{first:%a} {_format_day(first)}", ("Today" if first == today else _format_day(first))
        else:
            tip = axis = f"{first:%b %Y}"
        bars.append(
            {
                "count": value,
                "height": round(value / top * 100, 2),
                "tip": tip,
                "axis": axis,
                "label": i % step == 0 or i == len(buckets) - 1,
                "current": last == today,
            }
        )
    # Keep the last label clear of the one before it
    if len(bars) > 1 and (len(bars) - 1) % step and (len(bars) - 1) % step < step / 2:
        bars[(len(bars) - 1) // step * step]["label"] = False
    return {"unit": unit, "bars": bars, "ticks": [top, top // 2, 0], "peak": max(values, default=0)}


def _breakdown(model, field_name, queryset):
    field = model._meta.get_field(field_name)
    names = dict(field.flatchoices) if field.choices else {}
    rows = list(queryset.order_by().values(field_name).annotate(n=Count("id")).order_by("-n", field_name))
    total = sum(r["n"] for r in rows) or 1
    items = [{"label": names.get(r[field_name], r[field_name]) or "Not given", "count": r["n"]} for r in rows]
    if len(items) > BREAKDOWN_ROWS:
        rest = items[BREAKDOWN_ROWS - 1:]
        items = items[: BREAKDOWN_ROWS - 1] + [{"label": f"Other ({len(rest)})", "count": sum(i["count"] for i in rest)}]
    for item in items:
        item["share"] = round(item["count"] / total * 100)
    return items


def report_view(site, request):
    user = request.user
    submissions = visible_submissions(user)
    content = visible_content(user)
    leads_access = lead_access(user)
    if not (submissions or content or leads_access):
        raise PermissionDenied

    key, start, end = resolve_period(request.GET, earliest_date(submissions))
    query = period_query(key, start, end)
    dated = {s[0] for s in SUBMISSIONS} | {"everything", "leads", "follow-ups"}
    download = lambda kind, fmt: reverse("admin:reports_download", args=[kind, fmt], current_app=site.name) + (
        f"?{query}" if kind in dated else ""
    )

    types, breakdowns = [], []
    totals = {"received": 0, "new": 0, "in_progress": 0, "closed": 0}
    for slug, model, label, icon, fields in submissions:
        queryset = _in_period(model.objects.all(), start, end)
        by_status = dict(queryset.order_by().values_list("status").annotate(n=Count("id")))
        row = {
            "slug": slug,
            "label": label,
            "icon": icon,
            "received": sum(by_status.values()),
            **{status: by_status.get(status, 0) for status, _ in STATUSES},
            "xlsx": download(slug, "xlsx"),
            "csv": download(slug, "csv"),
            "list_url": reverse(f"admin:{model._meta.app_label}_{model._meta.model_name}_changelist", current_app=site.name)
            + "?" + urlencode({"created_at__gte": start.isoformat(), "created_at__lt": (end + timedelta(days=1)).isoformat()}),
        }
        for status in totals:
            totals[status] += row[status]
        types.append(row)
        if row["received"]:
            for field_name, title in fields:
                items = _breakdown(model, field_name, queryset)
                if len(items) > 1:  # a single value (everyone said the same) tells nothing
                    breakdowns.append({"title": f"{label} · {title.lower()}", "icon": icon, "items": items})

    answered = totals["in_progress"] + totals["closed"]
    context = {
        **site.each_context(request),
        "title": "Reports",
        "period_key": key,
        "periods": [{"key": k, "label": label, "url": f"?period={k}"} for k, label in PERIODS],
        "start": start,
        "end": end,
        "period_label": period_label(start, end),
        "types": types,
        "totals": totals,
        "reply_rate": round(answered / totals["received"] * 100) if totals["received"] else None,
        "chart": _chart(submissions, start, end, timezone.localdate()) if submissions else None,
        "breakdowns": breakdowns,
        "everything_xlsx": download("everything", "xlsx") if submissions or leads_access else None,
        "leads": lead_summary(start, end) if "leads" in leads_access else None,
        "staff": staff_activity(start, end) if "follow-ups" in leads_access else None,
        "lead_downloads": [
            {"label": label, "icon": icon, "xlsx": download(kind, "xlsx"), "csv": download(kind, "csv")}
            for kind, label, icon in [("leads", "Leads", "target"), ("follow-ups", "Follow-up history", "history")]
            if kind in leads_access
        ],
        "show_period": bool(submissions or leads_access),
        "content": [
            {"label": label, "icon": icon, "count": model.objects.count(),
             "xlsx": download(slug, "xlsx"), "csv": download(slug, "csv")}
            for slug, model, label, icon in content
        ],
    }
    return TemplateResponse(request, "admin/aaems/reports.html", context)


# ---------------------------------------------------------------------------- downloads
# Submissions read best as: ID, when, who and what, then contact details and how it is being handled
LEADING_FIELDS = ["id", "created_at"]
TRAILING_FIELDS = ["email", "phone", "status", "internal_notes", "updated_at", "lead"]
HEADINGS = {"id": "ID", "created_at": "Received", "updated_at": "Last updated"}


def export_fields(model):
    fields = [f for f in model._meta.concrete_fields if f.name not in EXCLUDED_FIELDS]
    names = {f.name for f in fields}
    if not {"created_at", "status"} <= names:  # website content keeps its own order
        return fields
    rank = {name: i for i, name in enumerate(LEADING_FIELDS)}
    rank.update({name: 1000 + i for i, name in enumerate(TRAILING_FIELDS)})
    return sorted(fields, key=lambda f: rank.get(f.name, 100))


def _cell(obj, field):
    if field.choices:
        return getattr(obj, f"get_{field.name}_display")()
    if field.is_relation:  # a lead, a member of staff: their name, not a number
        related = getattr(obj, field.name)
        if related is None:
            return ""
        return (related.get_full_name() or related.get_username()) if hasattr(related, "get_username") else str(related)
    value = getattr(obj, field.attname)
    if isinstance(value, FieldFile):
        return value.name or ""
    if isinstance(value, datetime):
        return timezone.localtime(value).replace(tzinfo=None, microsecond=0)
    if isinstance(value, bool):
        return "Yes" if value else "No"
    if isinstance(value, (list, tuple)):  # JSON lists, such as a facility's features
        return "; ".join(str(item) for item in value)
    if isinstance(value, dict):
        return json.dumps(value, ensure_ascii=False)
    return "" if value is None else value


def table(model, queryset, extra=()):
    """Header row and data rows for a model: readable headings, choice labels, local times.
    extra: more columns, as (heading, function of the object)."""
    fields = export_fields(model)
    headers = [HEADINGS.get(f.name) or capfirst(f.verbose_name) for f in fields] + [h for h, _ in extra]
    rows = ([_cell(obj, f) for f in fields] + [fn(obj) for _, fn in extra] for obj in queryset.iterator())
    return headers, rows


def csv_safe(value):
    """Stop spreadsheet apps treating user-supplied text as a formula."""
    if isinstance(value, datetime):
        return value.strftime("%Y-%m-%d %H:%M")
    if isinstance(value, date):
        return value.isoformat()
    text = "" if value is None else str(value)
    return "'" + text if text[:1] in ("=", "+", "-", "@", "\t", "\r") else text


def csv_response(headers, rows, filename):
    response = HttpResponse(content_type="text/csv; charset=utf-8")
    response["Content-Disposition"] = f'attachment; filename="{filename}.csv"'
    response.write("﻿")  # so Excel reads UTF-8 correctly
    writer = csv.writer(response)
    writer.writerow(headers)
    for row in rows:
        writer.writerow([csv_safe(v) for v in row])
    return response


def xlsx_response(sheets, filename):
    """sheets: [(title, headers, rows, intro_lines)]. A formatted workbook: green header row, filters, frozen
    header, real dates, sensible column widths. Text is always stored as text, never as a formula."""
    from openpyxl import Workbook
    from openpyxl.cell.cell import ILLEGAL_CHARACTERS_RE
    from openpyxl.styles import Alignment, Font, PatternFill
    from openpyxl.utils import get_column_letter

    head_font = Font(bold=True, color="FFFFFF")
    head_fill = PatternFill("solid", fgColor="0E3D2F")
    workbook = Workbook()
    workbook.remove(workbook.active)
    for title, headers, rows, intro in sheets:
        sheet = workbook.create_sheet(title[:31])
        for line in intro:
            sheet.append(line)
        if intro:
            sheet.cell(1, 1).font = Font(bold=True, size=14, color="0E3D2F")
            sheet.append([])
        header_row = sheet.max_row + 1 if intro else 1
        sheet.append(headers)
        widths = [len(str(h)) for h in headers]
        for row in rows:
            clean = [ILLEGAL_CHARACTERS_RE.sub("", v) if isinstance(v, str) else v for v in row]
            sheet.append(clean)
            for i, v in enumerate(clean):
                widths[i] = max(widths[i], min(len(str(v)), 60))
        for cell in sheet[header_row]:
            cell.font, cell.fill = head_font, head_fill
            cell.alignment = Alignment(vertical="center")
        for row in sheet.iter_rows(min_row=header_row + 1):
            for cell in row:
                if cell.data_type == "f":  # text that looks like a formula stays text
                    cell.data_type = "s"
                if isinstance(cell.value, datetime):
                    cell.number_format = "yyyy-mm-dd hh:mm"
                elif isinstance(cell.value, date):
                    cell.number_format = "yyyy-mm-dd"
        for i, width in enumerate(widths, start=1):
            sheet.column_dimensions[get_column_letter(i)].width = max(10, width + 2)
        sheet.freeze_panes = sheet.cell(header_row + 1, 1)
        if sheet.max_row > header_row:
            sheet.auto_filter.ref = f"A{header_row}:{get_column_letter(len(headers))}{sheet.max_row}"

    buffer = BytesIO()
    workbook.save(buffer)
    response = HttpResponse(
        buffer.getvalue(), content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )
    response["Content-Disposition"] = f'attachment; filename="{filename}.xlsx"'
    return response


def download_view(site, request, kind, fmt):
    if fmt not in ("xlsx", "csv"):
        raise Http404
    user = request.user
    stamp = timezone.localtime().strftime("%Y%m%d-%H%M")
    submissions = {s[0]: s for s in visible_submissions(user)}
    content = {c[0]: c for c in visible_content(user)}
    leads_access = lead_access(user)
    known = {s[0] for s in SUBMISSIONS} | {c[0] for c in CONTENT} | {"everything", "leads", "follow-ups"}
    if kind not in known:
        raise Http404
    if kind == "everything":
        allowed = bool(submissions or leads_access)
    else:
        allowed = kind in submissions or kind in content or kind in leads_access
    if not allowed:
        raise PermissionDenied

    if kind in content:
        _slug, model, label, _icon = content[kind]
        headers, rows = table(model, model.objects.all())
        logger.info("%s downloaded %s (%s)", user.get_username(), kind, fmt)
        name = f"aaems-{kind}-{stamp}"
        return csv_response(headers, rows, name) if fmt == "csv" else xlsx_response([(label, headers, rows, [])], name)

    key, start, end = resolve_period(request.GET, earliest_date(submissions.values()))
    span = f"{start:%Y%m%d}-{end:%Y%m%d}"
    logger.info("%s downloaded %s %s (%s)", user.get_username(), kind, span, fmt)

    if kind == "everything":
        if fmt != "xlsx":
            raise Http404
        summary_rows, sheets = [], []
        for _slug, model, label, _icon, _fields in submissions.values():
            queryset = _in_period(model.objects.order_by("-created_at"), start, end)
            by_status = dict(queryset.order_by().values_list("status").annotate(n=Count("id")))
            summary_rows.append([label, sum(by_status.values()), *(by_status.get(s, 0) for s, _ in STATUSES)])
            headers, rows = table(model, queryset)
            sheets.append((label, headers, rows, []))
        if summary_rows:
            summary_rows.append(["Total", *(sum(r[i] for r in summary_rows) for i in range(1, 5))])
        intro = [["AAEMS website report"], ["Period", period_label(start, end)],
                 ["Downloaded", timezone.localtime().replace(tzinfo=None, microsecond=0)]]
        summary = ("Summary", ["Type", "Received", *(label for _, label in STATUSES)], summary_rows, intro)
        for lead_kind in leads_access:
            headers, rows = _lead_table(lead_kind, start, end)
            sheets.append(("Leads" if lead_kind == "leads" else "Follow-ups", headers, rows, []))
        if "follow-ups" in leads_access:
            kinds, people = staff_activity(start, end)
            sheets.append((
                "Follow-ups by staff",
                ["Staff", *kinds, "Total", "Families contacted"],
                [[p["name"], *p["counts"], p["total"], p["families"]] for p in people],
                [],
            ))
        return xlsx_response([summary, *sheets], f"aaems-report-{span}")

    if kind in ("leads", "follow-ups"):
        headers, rows = _lead_table(kind, start, end)
        name = f"aaems-{kind}-{span}"
        title = "Leads" if kind == "leads" else "Follow-ups"
        return csv_response(headers, rows, name) if fmt == "csv" else xlsx_response([(title, headers, rows, [])], name)

    _slug, model, label, _icon, _fields = submissions[kind]
    queryset = _in_period(model.objects.order_by("-created_at"), start, end)
    headers, rows = table(model, queryset)
    name = f"aaems-{kind}-{span}"
    return csv_response(headers, rows, name) if fmt == "csv" else xlsx_response([(label, headers, rows, [])], name)


def _lead_table(kind, start, end):
    """Leads created in the period, or every history entry (contacts and system entries) in it."""
    if kind == "leads":
        from intake.leads import export_table

        return export_table(_leads_in(start, end).order_by("-created_at"))
    FollowUp = _model("intake.FollowUp")
    queryset = FollowUp.objects.filter(happened_at__date__gte=start, happened_at__date__lte=end)
    return table(FollowUp, queryset.select_related("lead", "staff").order_by("-happened_at"))
