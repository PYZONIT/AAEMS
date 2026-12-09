import io
import shutil
import tempfile
import zipfile
from datetime import timedelta
from pathlib import Path
from unittest import mock

from django.conf import settings
from django.contrib.auth.models import Permission, User
from django.core import mail
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.urls import reverse
from django.utils import timezone

from intake.models import ContactMessage, Enquiry, JobApplication, VisitRequest

TEMP_ROOT = Path(tempfile.mkdtemp(prefix="aaems-intake-tests-"))

PDF_BYTES = b"%PDF-1.7\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n"
DOC_BYTES = b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1" + b"\x00" * 64
PDF_TYPE = "application/pdf"
DOC_TYPE = "application/msword"
DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"


def docx_bytes():
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w") as archive:
        archive.writestr("[Content_Types].xml", "<Types/>")
        archive.writestr("word/document.xml", "<w:document/>")
    return buffer.getvalue()


def tearDownModule():
    shutil.rmtree(TEMP_ROOT, ignore_errors=True)


ENQUIRY = {
    "name": "Ayesha Khan", "email": "ayesha@example.com", "phone": "98765 43210", "grade": "Grade 3",
    "topic": "Admissions", "residency": "Day scholar", "message": "When do admissions open?",
}
VISIT = {
    "name": "Imran Shaikh", "email": "imran@example.com", "phone": "+91 98765 43210", "grade": "Grade 6",
    "preferred_time": "morning", "message": "We would like to see the hostels.",
}
CONTACT = {
    "first_name": "Sara", "last_name": "Patel", "email": "sara@example.com", "phone": "",
    "enquiry_type": "General Enquiry", "child_age_grade": "8 years old / Grade 3", "message": "Hello.",
}
APPLICATION = {
    "name": "Rahul Mehta", "email": "rahul@example.com", "phone": "9876543210", "role": "English teacher",
    "cover_note": "Why I want to work with you.", "lesson_url": "https://example.com/lesson",
}


@override_settings(
    SECURE_SSL_REDIRECT=False,
    MEDIA_ROOT=TEMP_ROOT / "media",
    PRIVATE_MEDIA_ROOT=TEMP_ROOT / "private",
    NOTIFY_EMAIL="office@example.com",
    CAREERS_EMAIL="careers@example.com",
)
class IntakeTestCase(TestCase):
    def setUp(self):
        cache.clear()
        shutil.rmtree(TEMP_ROOT / "private", ignore_errors=True)

    def post(self, path, data, **extra):
        return self.client.post(f"/api/v1/{path}/", data, content_type="application/json", **extra)

    def apply(self, resume=None, **overrides):
        data = {**APPLICATION, **overrides}
        if resume is not None:
            data["resume"] = resume
        return self.client.post("/api/v1/job-applications/", data)  # multipart

    def assertFieldErrors(self, response, *fields):
        self.assertEqual(response.status_code, 400, response.content)
        self.assertEqual(set(response.json()), set(fields))


class EnquiryTests(IntakeTestCase):
    def test_happy_path(self):
        response = self.post("enquiries", ENQUIRY)
        self.assertEqual(response.status_code, 201)
        enquiry = Enquiry.objects.get()
        self.assertEqual(set(response.json()), {"id", "detail"})
        self.assertEqual(response.json()["id"], enquiry.pk)
        self.assertTrue(response.json()["detail"])
        self.assertEqual((enquiry.name, enquiry.topic, enquiry.status), ("Ayesha Khan", "Admissions", "new"))

    def test_only_name_and_email_are_required(self):
        response = self.post("enquiries", {"name": "A", "email": "a@example.com"})
        self.assertEqual(response.status_code, 201)
        self.assertFieldErrors(self.post("enquiries", {}), "name", "email")

    def test_validation(self):
        self.assertFieldErrors(self.post("enquiries", {**ENQUIRY, "email": "not-an-email"}), "email")
        self.assertFieldErrors(self.post("enquiries", {**ENQUIRY, "name": " "}), "name")
        self.assertFieldErrors(self.post("enquiries", {**ENQUIRY, "phone": "call me <script>"}), "phone")
        self.assertFieldErrors(
            self.post("enquiries", {**ENQUIRY, "name": "x" * 121, "message": "x" * 3001, "grade": "x" * 51}),
            "name", "message", "grade",
        )
        self.assertEqual(Enquiry.objects.count(), 0)

    def test_sends_notification_email(self):
        self.post("enquiries", ENQUIRY)
        self.assertEqual(len(mail.outbox), 1)
        message = mail.outbox[0]
        self.assertEqual(message.to, ["office@example.com"])
        self.assertEqual(message.reply_to, ["ayesha@example.com"])
        self.assertIn("Ayesha Khan", message.subject)
        self.assertIn("When do admissions open?", message.body)

    def test_mail_failure_does_not_fail_the_request(self):
        with mock.patch("intake.notifications.EmailMessage.send", side_effect=OSError("smtp down")):
            with self.assertLogs("intake.notifications", level="ERROR"):
                response = self.post("enquiries", ENQUIRY)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(Enquiry.objects.count(), 1)

    def test_status_and_notes_cannot_be_set_by_the_public(self):
        self.post("enquiries", {**ENQUIRY, "status": "closed", "internal_notes": "injected"})
        enquiry = Enquiry.objects.get()
        self.assertEqual((enquiry.status, enquiry.internal_notes), ("new", ""))

    def test_accepts_form_encoded_posts(self):
        response = self.client.post("/api/v1/enquiries/", ENQUIRY)
        self.assertEqual(response.status_code, 201)


class VisitRequestTests(IntakeTestCase):
    def test_happy_path(self):
        tomorrow = timezone.localdate() + timedelta(days=1)
        response = self.post("visit-requests", {**VISIT, "preferred_date": tomorrow.isoformat()})
        self.assertEqual(response.status_code, 201)
        visit = VisitRequest.objects.get()
        self.assertEqual(response.json()["id"], visit.pk)
        self.assertEqual((visit.preferred_date, visit.preferred_time), (tomorrow, "morning"))
        self.assertEqual(len(mail.outbox), 1)

    def test_today_is_allowed_and_date_is_optional(self):
        today = timezone.localdate().isoformat()
        self.assertEqual(self.post("visit-requests", {**VISIT, "preferred_date": today}).status_code, 201)
        self.assertEqual(self.post("visit-requests", {"name": "A", "email": "a@example.com"}).status_code, 201)
        self.assertEqual(VisitRequest.objects.latest("id").preferred_time, "none")

    def test_validation(self):
        yesterday = (timezone.localdate() - timedelta(days=1)).isoformat()
        self.assertFieldErrors(self.post("visit-requests", {**VISIT, "preferred_date": yesterday}), "preferred_date")
        self.assertFieldErrors(self.post("visit-requests", {**VISIT, "preferred_date": "31/12/2030"}), "preferred_date")
        self.assertFieldErrors(self.post("visit-requests", {**VISIT, "preferred_time": "evening"}), "preferred_time")
        self.assertFieldErrors(self.post("visit-requests", {"phone": "12345678"}), "name", "email")
        self.assertEqual(VisitRequest.objects.count(), 0)


class ContactMessageTests(IntakeTestCase):
    def test_happy_path(self):
        response = self.post("contact-messages", CONTACT)
        self.assertEqual(response.status_code, 201)
        message = ContactMessage.objects.get()
        self.assertEqual(response.json()["id"], message.pk)
        self.assertEqual((message.first_name, message.enquiry_type), ("Sara", "General Enquiry"))
        self.assertEqual(len(mail.outbox), 1)

    def test_validation(self):
        self.assertFieldErrors(
            self.post("contact-messages", {"phone": "12345678"}),
            "first_name", "last_name", "email", "enquiry_type", "message",
        )
        self.assertFieldErrors(self.post("contact-messages", {**CONTACT, "message": "x" * 5001}), "message")
        self.assertFieldErrors(self.post("contact-messages", {**CONTACT, "first_name": "x" * 81}), "first_name")
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_non_object_body_is_a_400(self):
        self.assertEqual(self.post("contact-messages", ["not", "an", "object"]).status_code, 400)


class JobApplicationTests(IntakeTestCase):
    def test_happy_path_pdf(self):
        response = self.apply(SimpleUploadedFile("My CV.pdf", PDF_BYTES, PDF_TYPE))
        self.assertEqual(response.status_code, 201, response.content)
        application = JobApplication.objects.get()
        self.assertEqual(response.json()["id"], application.pk)
        self.assertEqual((application.role, application.lesson_url), ("English teacher", "https://example.com/lesson"))
        self.assertEqual(application.resume_original_name, "My CV.pdf")
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].attachments, [])
        # Applications go to the recruitment address, not the office
        self.assertEqual(mail.outbox[0].to, ["careers@example.com"])

    def test_resume_is_stored_privately_under_a_random_name(self):
        self.apply(SimpleUploadedFile("My CV.pdf", PDF_BYTES, PDF_TYPE))
        self.apply(SimpleUploadedFile("My CV.pdf", PDF_BYTES, PDF_TYPE), email="other@example.com")
        first, second = JobApplication.objects.order_by("id")
        self.assertRegex(first.resume.name, r"^resumes/\d{4}/\d{2}/[0-9a-f]{32}\.pdf$")
        self.assertNotEqual(first.resume.name, second.resume.name)
        stored = Path(first.resume.path)
        self.assertEqual(stored.read_bytes(), PDF_BYTES)
        self.assertTrue(stored.is_relative_to(TEMP_ROOT / "private"))
        self.assertFalse(stored.is_relative_to(TEMP_ROOT / "media"))
        with self.assertRaises(ValueError):
            first.resume.url
        self.assertEqual(self.client.get(f"/media/{first.resume.name}").status_code, 404)

    def test_accepts_doc_and_docx(self):
        self.assertEqual(self.apply(SimpleUploadedFile("cv.docx", docx_bytes(), DOCX_TYPE)).status_code, 201)
        self.assertEqual(self.apply(SimpleUploadedFile("cv.DOC", DOC_BYTES, DOC_TYPE)).status_code, 201)
        # Browsers without a handler for the type send a generic one.
        self.assertEqual(self.apply(SimpleUploadedFile("cv.pdf", PDF_BYTES, "application/octet-stream")).status_code, 201)
        self.assertEqual(JobApplication.objects.count(), 3)

    def test_rejects_wrong_file_types(self):
        cases = {
            "wrong extension": SimpleUploadedFile("cv.exe", PDF_BYTES, PDF_TYPE),
            "no extension": SimpleUploadedFile("cv", PDF_BYTES, PDF_TYPE),
            "image": SimpleUploadedFile("cv.png", b"\x89PNG\r\n\x1a\n", "image/png"),
            "double extension": SimpleUploadedFile("cv.pdf.html", PDF_BYTES, PDF_TYPE),
            "pdf name, executable bytes": SimpleUploadedFile("cv.pdf", b"MZ\x90\x00" + b"\x00" * 32, PDF_TYPE),
            "pdf name, html bytes": SimpleUploadedFile("cv.pdf", b"<html><script>1</script></html>", PDF_TYPE),
            "pdf bytes, wrong declared type": SimpleUploadedFile("cv.pdf", PDF_BYTES, "text/html"),
            "doc name, pdf bytes": SimpleUploadedFile("cv.doc", PDF_BYTES, DOC_TYPE),
            "docx name, plain zip": SimpleUploadedFile("cv.docx", self.plain_zip(), DOCX_TYPE),
            "docx name, pdf bytes": SimpleUploadedFile("cv.docx", PDF_BYTES, DOCX_TYPE),
        }
        for label, upload in cases.items():
            with self.subTest(label):
                self.assertFieldErrors(self.apply(upload), "resume")
        self.assertEqual(JobApplication.objects.count(), 0)
        self.assertFalse((TEMP_ROOT / "private" / "resumes").exists())

    @staticmethod
    def plain_zip():
        buffer = io.BytesIO()
        with zipfile.ZipFile(buffer, "w") as archive:
            archive.writestr("notes.txt", "hello")
        return buffer.getvalue()

    def test_rejects_oversized_resume(self):
        limit = settings.RESUME_MAX_BYTES
        self.assertEqual(limit, 5 * 1024 * 1024)
        too_big = SimpleUploadedFile("cv.pdf", PDF_BYTES + b"0" * (limit - len(PDF_BYTES) + 1), PDF_TYPE)
        self.assertFieldErrors(self.apply(too_big), "resume")
        exactly = SimpleUploadedFile("cv.pdf", PDF_BYTES + b"0" * (limit - len(PDF_BYTES)), PDF_TYPE)
        self.assertEqual(self.apply(exactly).status_code, 201)
        self.assertEqual(JobApplication.objects.count(), 1)

    def test_validation(self):
        self.assertFieldErrors(self.apply(), "resume")
        self.assertFieldErrors(self.apply(SimpleUploadedFile("cv.pdf", b"", PDF_TYPE)), "resume")
        self.assertFieldErrors(self.client.post("/api/v1/job-applications/", {}), "name", "email", "role", "cover_note", "resume")
        self.assertFieldErrors(self.apply(SimpleUploadedFile("cv.pdf", PDF_BYTES, PDF_TYPE), lesson_url="not a url"), "lesson_url")
        self.assertFieldErrors(self.apply(SimpleUploadedFile("cv.pdf", PDF_BYTES, PDF_TYPE), cover_note="x" * 10001), "cover_note")
        self.assertEqual(JobApplication.objects.count(), 0)

    def test_lesson_url_is_optional(self):
        response = self.apply(SimpleUploadedFile("cv.pdf", PDF_BYTES, PDF_TYPE), lesson_url="")
        self.assertEqual(response.status_code, 201)


class HoneypotTests(IntakeTestCase):
    def test_filled_honeypot_is_accepted_but_nothing_is_saved_or_sent(self):
        for path, payload in (("enquiries", ENQUIRY), ("visit-requests", VISIT), ("contact-messages", CONTACT)):
            with self.subTest(path):
                response = self.post(path, {**payload, "website": "http://spam.example"})
                self.assertEqual(response.status_code, 201)
                self.assertEqual(set(response.json()), {"id", "detail"})
        response = self.apply(SimpleUploadedFile("cv.pdf", PDF_BYTES, PDF_TYPE), website="http://spam.example")
        self.assertEqual(response.status_code, 201)

        for model in (Enquiry, VisitRequest, ContactMessage, JobApplication):
            self.assertEqual(model.objects.count(), 0)
        self.assertEqual(mail.outbox, [])
        self.assertFalse((TEMP_ROOT / "private" / "resumes").exists())

    def test_honeypot_response_matches_a_real_one(self):
        real = self.post("enquiries", ENQUIRY).json()
        fake = self.post("enquiries", {**ENQUIRY, "website": "x"}).json()
        self.assertEqual(real["detail"], fake["detail"])

    def test_empty_honeypot_is_a_normal_submission(self):
        self.assertEqual(self.post("enquiries", {**ENQUIRY, "website": ""}).status_code, 201)
        self.assertEqual(Enquiry.objects.count(), 1)


class ThrottleTests(IntakeTestCase):
    def test_eleventh_post_from_one_ip_is_throttled(self):
        for _ in range(10):
            self.assertEqual(self.post("enquiries", ENQUIRY).status_code, 201)
        response = self.post("enquiries", ENQUIRY)
        self.assertEqual(response.status_code, 429)
        self.assertIn("Retry-After", response.headers)
        self.assertEqual(Enquiry.objects.count(), 10)

    def test_limit_is_per_endpoint_and_per_ip(self):
        for _ in range(10):
            self.post("enquiries", ENQUIRY)
        self.assertEqual(self.post("enquiries", ENQUIRY).status_code, 429)
        self.assertEqual(self.post("contact-messages", CONTACT).status_code, 201)
        self.assertEqual(self.post("enquiries", ENQUIRY, REMOTE_ADDR="203.0.113.9").status_code, 201)

    def test_invalid_and_honeypot_posts_count_towards_the_limit(self):
        for _ in range(5):
            self.post("visit-requests", {})
            self.post("visit-requests", {**VISIT, "website": "x"})
        self.assertEqual(self.post("visit-requests", VISIT).status_code, 429)


class NotPubliclyReadableTests(IntakeTestCase):
    def test_submissions_cannot_be_listed_or_fetched(self):
        self.post("enquiries", ENQUIRY)
        self.post("visit-requests", VISIT)
        self.post("contact-messages", CONTACT)
        self.apply(SimpleUploadedFile("cv.pdf", PDF_BYTES, PDF_TYPE))
        for path in ("enquiries", "visit-requests", "contact-messages", "job-applications"):
            with self.subTest(path):
                response = self.client.get(f"/api/v1/{path}/")
                self.assertEqual(response.status_code, 405)
                self.assertNotIn("example.com", response.content.decode())
                self.assertEqual(self.client.get(f"/api/v1/{path}/1/").status_code, 404)
                for method in ("put", "patch", "delete"):
                    self.assertEqual(getattr(self.client, method)(f"/api/v1/{path}/").status_code, 405)


class AdminTests(IntakeTestCase):
    def setUp(self):
        super().setUp()
        self.apply(SimpleUploadedFile("My CV.pdf", PDF_BYTES, PDF_TYPE))
        self.application = JobApplication.objects.get()
        self.resume_url = reverse("admin:intake_jobapplication_resume", args=[self.application.pk])

    def staff(self, username, *codenames):
        user = User.objects.create_user(username, password="pw", is_staff=True)
        user.user_permissions.set(Permission.objects.filter(content_type__app_label="intake", codename__in=codenames))
        return user

    def test_resume_download_requires_staff_with_permission(self):
        response = self.client.get(self.resume_url)
        self.assertEqual(response.status_code, 302)
        self.assertIn("/admin/login/", response["Location"])

        self.client.force_login(User.objects.create_user("parent", password="pw"))
        self.assertEqual(self.client.get(self.resume_url).status_code, 302)

        self.client.force_login(self.staff("editor"))
        self.assertEqual(self.client.get(self.resume_url).status_code, 403)

        self.client.force_login(self.staff("office", "view_jobapplication"))
        response = self.client.get(self.resume_url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(b"".join(response.streaming_content), PDF_BYTES)
        self.assertIn('attachment; filename="My CV.pdf"', response["Content-Disposition"])

    def test_submissions_are_read_only_apart_from_status_and_notes(self):
        self.client.force_login(self.staff("office", "view_jobapplication", "change_jobapplication"))
        change_url = reverse("admin:intake_jobapplication_change", args=[self.application.pk])
        self.assertEqual(self.client.get(reverse("admin:intake_jobapplication_changelist")).status_code, 200)
        self.assertEqual(self.client.get(change_url).status_code, 200)
        self.assertEqual(self.client.get(reverse("admin:intake_jobapplication_add")).status_code, 403)

        response = self.client.post(
            change_url, {"status": "in_progress", "internal_notes": "Called.", "name": "Changed", "email": "x@example.com"}
        )
        self.assertEqual(response.status_code, 302)
        self.application.refresh_from_db()
        self.assertEqual((self.application.status, self.application.internal_notes), ("in_progress", "Called."))
        self.assertEqual((self.application.name, self.application.email), ("Rahul Mehta", "rahul@example.com"))

    def test_csv_export(self):
        self.post("enquiries", {**ENQUIRY, "name": "=HYPERLINK(1)"})
        enquiry = Enquiry.objects.get()
        self.client.force_login(self.staff("office", "view_enquiry"))
        response = self.client.post(
            reverse("admin:intake_enquiry_changelist"),
            {"action": "export_csv", "_selected_action": [enquiry.pk]},
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response["Content-Type"].startswith("text/csv"))
        body = response.content.decode("utf-8-sig")
        header, row = body.strip().splitlines()
        self.assertIn("Email", header)
        self.assertIn("ayesha@example.com", row)
        self.assertIn("'=HYPERLINK(1)", row)
