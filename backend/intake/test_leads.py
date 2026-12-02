"""Lead management: website forms become leads, staff follow-ups are recorded, and history can't be rewritten."""

from datetime import timedelta
from io import BytesIO

import openpyxl
from django.contrib.auth.models import Group, User
from django.core.cache import cache
from django.core.management import call_command
from django.test import TestCase, override_settings
from django.urls import reverse
from django.utils import timezone

from intake.leads import record_contact
from intake.models import ContactMessage, Enquiry, FollowUp, Lead, VisitRequest

ENQUIRY = {"name": "Ayesha Khan", "email": "Ayesha@Example.com", "phone": "98765 43210", "grade": "Grade 3",
           "topic": "Admissions", "message": "When do admissions open?"}


@override_settings(SECURE_SSL_REDIRECT=False, NOTIFY_EMAIL="office@example.com")
class LeadTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("setup_groups", verbosity=0)
        cls.office = User.objects.create_user("office", password="pw-for-tests-123", is_staff=True, first_name="Imran")
        cls.office.groups.add(Group.objects.get(name="Admissions office"))
        cls.editor = User.objects.create_user("editor", password="pw-for-tests-123", is_staff=True)
        cls.editor.groups.add(Group.objects.get(name="Content editors"))
        cls.boss = User.objects.create_superuser("boss", "boss@example.com", "pw-for-tests-123")

    def setUp(self):
        cache.clear()  # the public endpoints are throttled

    def post(self, path, data):
        response = self.client.post(f"/api/v1/{path}/", data, content_type="application/json")
        self.assertEqual(response.status_code, 201, response.content)
        return response

    def enquire(self, **overrides):
        self.post("enquiries", {**ENQUIRY, **overrides})
        return Enquiry.objects.latest("id")

    def log(self, lead, **data):
        self.client.force_login(self.office)
        form = {"kind": "call", "outcome": "reached", "note": "Spoke to the mother.",
                "happened_at": timezone.localtime().strftime("%Y-%m-%dT%H:%M"), **data}
        return self.client.post(reverse("admin:intake_lead_follow_up", args=[lead.pk]), form)

    # ------------------------------------------------------------------ forms become leads
    def test_a_website_enquiry_starts_a_lead(self):
        enquiry = self.enquire()
        lead = enquiry.lead
        self.assertEqual((lead.name, lead.email, lead.phone_digits, lead.grade), ("Ayesha Khan", "ayesha@example.com", "9876543210", "Grade 3"))
        self.assertEqual((lead.source, lead.stage, lead.next_follow_up), ("enquiry", "new", timezone.localdate()))
        entry = lead.follow_ups.get()
        self.assertEqual(entry.kind, "submission")
        self.assertIn("When do admissions open?", entry.note)

    def test_the_same_family_joins_one_lead(self):
        lead = self.enquire().lead
        # Same phone written differently, different email: still the same family
        self.post("visit-requests", {"name": "Ayesha Khan", "email": "other@example.com", "phone": "+91 98765-43210",
                                     "preferred_time": "morning"})
        self.post("contact-messages", {"first_name": "A", "last_name": "Khan", "email": "AYESHA@example.com",
                                       "enquiry_type": "Fees", "message": "Fees?"})
        self.assertEqual(Lead.objects.count(), 1)
        lead.refresh_from_db()
        self.assertEqual(lead.stage, "visit_scheduled")  # a visit request moves a new lead on
        self.assertEqual(VisitRequest.objects.get().lead, lead)
        self.assertEqual(ContactMessage.objects.get().lead, lead)
        self.assertEqual(lead.follow_ups.filter(kind="submission").count(), 3)

    def test_a_family_writing_again_after_a_closed_lead_starts_a_new_one(self):
        lead = self.enquire().lead
        Lead.objects.filter(pk=lead.pk).update(stage="admitted")
        self.assertNotEqual(self.enquire().lead, lead)

    def test_job_applications_are_not_leads(self):
        self.assertFalse(hasattr(__import__("intake.models").models.JobApplication, "lead"))

    # ------------------------------------------------------------------ logging follow-ups
    def test_logging_a_call_updates_the_lead(self):
        enquiry = self.enquire()
        lead = enquiry.lead
        response = self.log(lead, next_follow_up=(timezone.localdate() + timedelta(days=3)).isoformat())
        self.assertRedirects(response, reverse("admin:intake_lead_change", args=[lead.pk]) + "#history", fetch_redirect_response=False)
        lead.refresh_from_db()
        call = lead.follow_ups.get(kind="call")
        self.assertEqual((call.staff, call.outcome, call.note), (self.office, "reached", "Spoke to the mother."))
        self.assertEqual(lead.stage, "contacted")  # first contact moves a new lead on
        self.assertEqual(lead.next_follow_up, timezone.localdate() + timedelta(days=3))
        enquiry.refresh_from_db()
        self.assertEqual(enquiry.status, "in_progress")  # no longer "waiting for a reply"

    def test_a_done_follow_up_clears_the_due_date_and_backdated_calls_keep_their_time(self):
        lead = self.enquire().lead
        yesterday = timezone.localtime() - timedelta(days=1)
        self.log(lead, happened_at=yesterday.strftime("%Y-%m-%dT%H:%M"))
        lead.refresh_from_db()
        self.assertIsNone(lead.next_follow_up)
        stage_entry = lead.follow_ups.get(kind="stage")
        self.assertEqual(stage_entry.happened_at, lead.follow_ups.get(kind="call").happened_at)

    def test_follow_up_form_checks(self):
        lead = self.enquire().lead
        future = (timezone.localtime() + timedelta(days=1)).strftime("%Y-%m-%dT%H:%M")
        self.assertContains(self.log(lead, happened_at=future), "can&#x27;t be in the future")
        self.assertContains(self.log(lead, kind="note", note=""), "Write the note.")
        self.assertContains(self.log(lead, stage="lost", note=""), "why the family is not joining")
        self.assertFalse(lead.follow_ups.exclude(kind="submission").exists())
        # Not joining, with a reason: lead closes, reason kept
        self.log(lead, stage="lost", note="Moved to Nandurbar.")
        lead.refresh_from_db()
        self.assertEqual((lead.stage, lead.lost_reason, lead.next_follow_up), ("lost", "Moved to Nandurbar.", None))

    def test_only_admissions_staff_can_log(self):
        lead = self.enquire().lead
        url = reverse("admin:intake_lead_follow_up", args=[lead.pk])
        self.client.force_login(self.editor)
        self.assertEqual(self.client.post(url, {"kind": "call"}).status_code, 403)
        self.client.force_login(self.office)
        self.assertEqual(self.client.get(url).status_code, 405)

    # ------------------------------------------------------------------ the admin
    def test_lead_page_shows_history_and_counts(self):
        lead = self.enquire().lead
        record_contact(lead, self.office, kind="call", outcome="no_answer")
        record_contact(lead, self.office, kind="whatsapp", note="Sent the brochure.")
        Lead.objects.filter(pk=lead.pk).update(next_follow_up=timezone.localdate())  # contacts cleared it; due again
        self.client.force_login(self.office)
        response = self.client.get(reverse("admin:intake_lead_change", args=[lead.pk]))
        self.assertEqual(response.context["contact_total"], 2)
        self.assertEqual(response.context["contact_by_staff"], [("Imran", 2)])
        self.assertContains(response, "Sent the brochure.")
        self.assertContains(response, "https://wa.me/919876543210")
        self.assertContains(response, "Log a follow-up")

        listing = self.client.get(reverse("admin:intake_lead_changelist"), {"due": "now"})
        self.assertEqual(listing.context["cl"].result_count, 1)
        self.assertContains(self.client.get("/admin/"), "Follow-ups due")

    def test_editing_a_lead_records_stage_and_assignment(self):
        lead = self.enquire().lead
        self.client.force_login(self.office)
        response = self.client.post(reverse("admin:intake_lead_change", args=[lead.pk]), {
            "name": lead.name, "phone": lead.phone, "email": lead.email, "child_name": "", "grade": lead.grade,
            "stage": "applied", "assigned_to": self.office.pk, "next_follow_up": "", "lost_reason": "", "source": "enquiry",
        })
        self.assertEqual(response.status_code, 302, response.content[:2000])
        notes = list(lead.follow_ups.values_list("kind", "note"))
        self.assertIn(("stage", "New → Applied"), notes)
        self.assertIn(("assigned", "Assigned to Imran"), notes)

    def test_a_manual_lead_needs_a_phone_or_email(self):
        self.client.force_login(self.office)
        add = reverse("admin:intake_lead_add")
        base = {"name": "Walk-in family", "phone": "", "email": "", "child_name": "", "grade": "",
                "stage": "new", "assigned_to": "", "next_follow_up": "", "lost_reason": "", "source": "walk_in"}
        self.assertContains(self.client.post(add, base), "Give a phone number or an email address")
        self.assertEqual(self.client.post(add, {**base, "phone": "9822012345"}).status_code, 302)
        self.assertEqual(Lead.objects.get().follow_ups.get().kind, "created")

    def test_history_cannot_be_edited_or_deleted_by_staff(self):
        lead = self.enquire().lead
        entry = lead.follow_ups.get()
        self.client.force_login(self.office)
        self.assertEqual(self.client.get(reverse("admin:intake_followup_changelist")).status_code, 200)
        self.assertEqual(self.client.post(reverse("admin:intake_followup_change", args=[entry.pk]), {"note": "x"}).status_code, 403)
        self.assertEqual(self.client.post(reverse("admin:intake_followup_delete", args=[entry.pk]), {"post": "yes"}).status_code, 403)
        self.assertEqual(self.client.post(reverse("admin:intake_lead_delete", args=[lead.pk]), {"post": "yes"}).status_code, 403)
        entry.refresh_from_db()

    # ------------------------------------------------------------------ reports
    def test_reports_count_follow_ups_per_staff_member(self):
        lead = self.enquire().lead
        record_contact(lead, self.office, kind="call")
        record_contact(lead, self.office, kind="call")
        record_contact(lead, self.boss, kind="whatsapp")
        self.client.force_login(self.boss)
        context = self.client.get("/admin/reports/").context
        kinds, people = context["staff"]
        self.assertEqual(kinds[:2], ["Phone call", "WhatsApp"])
        imran = next(p for p in people if p["name"] == "Imran")
        self.assertEqual((imran["counts"][0], imran["total"], imran["families"]), (2, 2, 1))
        self.assertEqual((context["leads"]["created"], context["leads"]["contacts"], context["leads"]["not_contacted"]), (1, 3, 0))

        workbook = openpyxl.load_workbook(BytesIO(self.client.get("/admin/reports/download/everything/xlsx/").content))
        self.assertIn("Follow-ups by staff", workbook.sheetnames)
        leads_sheet = openpyxl.load_workbook(BytesIO(self.client.get("/admin/reports/download/leads/xlsx/").content)).active
        headers = [c.value for c in leads_sheet[1]]
        row = dict(zip(headers, [c.value for c in leads_sheet[2]]))
        self.assertEqual((row["Follow-ups by staff"], row["Stage"]), (3, "Contacted"))
        self.assertNotIn("Phone digits", headers)
        history = openpyxl.load_workbook(BytesIO(self.client.get("/admin/reports/download/follow-ups/xlsx/").content)).active
        self.assertIn("Imran", [c.value for c in history["F"]] + [c.value for row in history.iter_rows() for c in row])

        self.client.force_login(self.editor)
        self.assertEqual(self.client.get("/admin/reports/download/leads/xlsx/").status_code, 403)
        self.assertIsNone(self.client.get("/admin/reports/").context["staff"])
