"""Give every submission received before lead management existed a lead, oldest first.

Same rules as intake.leads.attach_to_lead (one open lead per email or phone), written against the historical
models. Submissions staff already handled ("In progress" / "Closed") make their lead "Contacted"; leads with
anything still "New" are due for a follow-up today.
"""

from django.db import migrations
from django.db.models import Q
from django.utils import timezone

SOURCES = {"enquiry": "enquiry", "visitrequest": "visit", "contactmessage": "contact"}


def _digits(phone):
    return "".join(ch for ch in phone or "" if ch.isdigit())[-10:]


def link(apps, schema_editor):
    Lead = apps.get_model("intake", "Lead")
    FollowUp = apps.get_model("intake", "FollowUp")
    submissions = []
    for model_name in SOURCES:
        model = apps.get_model("intake", model_name)
        submissions += [(s.created_at, model_name, model, s) for s in model.objects.filter(lead__isnull=True)]
    submissions.sort(key=lambda item: (item[0], item[1]))
    today = timezone.localdate()

    for _when, model_name, model, s in submissions:
        email = (s.email or "").strip().lower()
        digits = _digits(s.phone)
        match = Q(email__iexact=email) if email else Q()
        if digits:
            match |= Q(phone_digits=digits)
        lead = Lead.objects.filter(match).exclude(stage__in=["admitted", "lost"]).order_by("-created_at").first()
        name = getattr(s, "name", "") or f"{getattr(s, 'first_name', '')} {getattr(s, 'last_name', '')}".strip()
        grade = getattr(s, "grade", "") or getattr(s, "child_age_grade", "")
        if lead is None:
            lead = Lead.objects.create(
                name=name or email, email=email, phone=s.phone, phone_digits=digits, grade=grade,
                source=SOURCES[model_name], created_at=s.created_at,
            )
        else:
            lead.phone = lead.phone or s.phone
            lead.phone_digits = lead.phone_digits or digits
            lead.email = lead.email or email
            lead.grade = lead.grade or grade
        if s.status != "new" and lead.stage == "new":
            lead.stage = "contacted"
        if model_name == "visitrequest" and lead.stage in ("new", "contacted"):
            lead.stage = "visit_scheduled"
        if s.status == "new":
            lead.next_follow_up = today
        lead.save()
        model.objects.filter(pk=s.pk).update(lead=lead)
        detail = getattr(s, "topic", "") or getattr(s, "enquiry_type", "")
        FollowUp.objects.create(
            lead=lead, kind="submission", happened_at=s.created_at,
            note=f"{model._meta.verbose_name.capitalize()} received through the website" + (f" – {detail}" if detail else ""),
        )


def unlink(apps, schema_editor):
    apps.get_model("intake", "Lead").objects.all().delete()


class Migration(migrations.Migration):
    dependencies = [("intake", "0002_leads")]
    operations = [migrations.RunPython(link, unlink)]
