"""Lead management: website forms become leads, and everything that happens to a lead is written to its history.

One family = one lead. A new enquiry, visit request or contact message joins the open lead with the same
email address or phone number; if there is none, a new lead starts. Admitted and "not joining" leads are
closed: a family that writes again after that starts a fresh lead, so old outcomes are never rewritten.
"""

import logging

from django.db.models import Count, Max, Q
from django.utils import timezone

from .models import ContactMessage, Enquiry, FollowUp, Lead, VisitRequest, phone_digits

logger = logging.getLogger(__name__)

SOURCES = {Enquiry: Lead.Source.ENQUIRY, VisitRequest: Lead.Source.VISIT, ContactMessage: Lead.Source.CONTACT}
# Stages a visit request moves a lead past (a family asking to visit has, at least, a visit to schedule)
BEFORE_VISIT = (Lead.Stage.NEW, Lead.Stage.CONTACTED)


def _contact_name(submission):
    name = getattr(submission, "name", "")
    if not name:
        name = f"{getattr(submission, 'first_name', '')} {getattr(submission, 'last_name', '')}".strip()
    return name or submission.email


def _grade(submission):
    return getattr(submission, "grade", "") or getattr(submission, "child_age_grade", "")


def _summary(submission):
    text = f"{submission._meta.verbose_name.capitalize()} received through the website"
    detail = getattr(submission, "topic", "") or getattr(submission, "enquiry_type", "")
    if isinstance(submission, VisitRequest) and submission.preferred_date:
        detail = f"would like to visit on {submission.preferred_date:%d %b %Y} ({submission.get_preferred_time_display().lower()})"
    if detail:
        text += f" – {detail}"
    message = (getattr(submission, "message", "") or "").strip()
    return f"{text}\n“{message[:400]}”" if message else text


def find_open_lead(email, phone):
    digits = phone_digits(phone)
    match = Q()
    if email:
        match |= Q(email__iexact=email.strip())
    if digits:
        match |= Q(phone_digits=digits)
    if not match:
        return None
    return Lead.objects.filter(match).exclude(stage__in=Lead.CLOSED_STAGES).order_by("-updated_at").first()


def attach_to_lead(submission):
    """Join a new website submission to its family's lead (creating one if needed) and record it."""
    lead = find_open_lead(submission.email, submission.phone)
    today = timezone.localdate()
    if lead is None:
        lead = Lead.objects.create(
            name=_contact_name(submission),
            email=submission.email,
            phone=submission.phone,
            grade=_grade(submission),
            source=SOURCES[type(submission)],
            next_follow_up=today,
            created_at=submission.created_at,
        )
    else:
        changed = []
        for field, value in (("phone", submission.phone), ("email", submission.email), ("grade", _grade(submission))):
            if value and not getattr(lead, field):
                setattr(lead, field, value)
                changed.append(field)
        if lead.next_follow_up is None or lead.next_follow_up > today:  # a new message wants a reply now
            lead.next_follow_up = today
            changed.append("next_follow_up")
        lead.save(update_fields=[*changed, "phone_digits", "updated_at"])

    type(submission).objects.filter(pk=submission.pk).update(lead=lead)
    submission.lead = lead
    FollowUp.objects.create(
        lead=lead, kind=FollowUp.Kind.SUBMISSION, note=_summary(submission), happened_at=submission.created_at
    )
    if isinstance(submission, VisitRequest) and lead.stage in BEFORE_VISIT:
        change_stage(lead, Lead.Stage.VISIT_SCHEDULED, staff=None, note="A campus visit was requested on the website.")
    return lead


def attach_safely(submission):
    """For the public form endpoints: a problem here must never lose the family's message."""
    if type(submission) not in SOURCES:
        return None
    try:
        return attach_to_lead(submission)
    except Exception:
        logger.exception("Could not attach %s #%s to a lead", type(submission).__name__, submission.pk)
        return None


def change_stage(lead, stage, staff, note="", happened_at=None):
    if stage == lead.stage:
        return False
    old = lead.get_stage_display()
    lead.stage = stage
    if not lead.is_open:
        lead.next_follow_up = None
    lead.save(update_fields=["stage", "next_follow_up", "updated_at"])
    text = f"{old} → {lead.get_stage_display()}"
    FollowUp.objects.create(
        lead=lead, kind=FollowUp.Kind.STAGE, staff=staff, note=f"{text}\n{note}".strip(),
        happened_at=happened_at or timezone.now(),
    )
    return True


def log_assignment(lead, previous, staff):
    if lead.assigned_to_id == (previous.pk if previous else None):
        return
    who = _person(lead.assigned_to) if lead.assigned_to else "nobody"
    note = f"Assigned to {who}" + (f" (was {_person(previous)})" if previous else "")
    FollowUp.objects.create(lead=lead, kind=FollowUp.Kind.ASSIGNED, staff=staff, note=note)


def record_contact(lead, staff, kind, outcome="", note="", happened_at=None, next_follow_up=None, stage=None):
    """Staff contacted the family (or wrote a note). Updates the lead the way the office expects:
    the first contact moves a new lead to Contacted, website forms of this lead stop showing as "New",
    and the follow-up date moves on (or is cleared once a due follow-up has been done)."""
    follow_up = FollowUp.objects.create(
        lead=lead, kind=kind, outcome=outcome, note=note, staff=staff, happened_at=happened_at or timezone.now()
    )
    if kind in FollowUp.CONTACT_KINDS:
        if stage is None and lead.stage == Lead.Stage.NEW:
            stage = Lead.Stage.CONTACTED
        for model in SOURCES:
            model.objects.filter(lead=lead, status=model.Status.NEW).update(
                status=model.Status.IN_PROGRESS, updated_at=timezone.now()
            )
    if next_follow_up:
        lead.next_follow_up = next_follow_up
    elif kind in FollowUp.CONTACT_KINDS and lead.next_follow_up and lead.next_follow_up <= timezone.localdate():
        lead.next_follow_up = None  # the due follow-up is done
    lead.save(update_fields=["next_follow_up", "updated_at"])
    if stage:
        change_stage(lead, stage, staff, happened_at=follow_up.happened_at)
    return follow_up


CONTACTS = Q(follow_ups__kind__in=FollowUp.CONTACT_KINDS)


def annotate_contacts(queryset):
    """Adds contact_count (how many times staff contacted the family) and last_contact_at."""
    return queryset.annotate(
        contact_count=Count("follow_ups", filter=CONTACTS),
        last_contact_at=Max("follow_ups__happened_at", filter=CONTACTS),
    )


def export_table(queryset):
    """Leads for Excel/CSV: every field plus how often and when staff last contacted the family."""
    from config.reports import table

    def last(lead):
        return timezone.localtime(lead.last_contact_at).replace(tzinfo=None, microsecond=0) if lead.last_contact_at else ""

    return table(
        Lead,
        annotate_contacts(queryset).select_related("assigned_to"),
        extra=[("Follow-ups by staff", lambda lead: lead.contact_count), ("Last contact", last)],
    )


def _person(user):
    return user.get_full_name() or user.get_username()


def person(user):
    return _person(user) if user else "Website"
