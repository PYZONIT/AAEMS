from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone

from .storage import private_storage, resume_upload_path
from .validators import phone_validator, validate_resume


class Submission(models.Model):
    """Fields shared by everything the public can send us."""

    class Status(models.TextChoices):
        NEW = "new", "New"
        IN_PROGRESS = "in_progress", "In progress"
        CLOSED = "closed", "Closed"

    email = models.EmailField(max_length=254)
    phone = models.CharField(max_length=30, blank=True, validators=[phone_validator])
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.NEW)
    internal_notes = models.TextField(blank=True, help_text="Visible to staff only.")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
        ordering = ["-created_at"]


def phone_digits(phone):
    """The last 10 digits of a phone number, so "+91 98765 43210" and "098765-43210" match."""
    digits = "".join(ch for ch in phone or "" if ch.isdigit())
    return digits[-10:]


class Lead(models.Model):
    """A family the school is talking to. Every website form from the same email or phone joins one lead."""

    class Stage(models.TextChoices):
        NEW = "new", "New"
        CONTACTED = "contacted", "Contacted"
        VISIT_SCHEDULED = "visit_scheduled", "Visit scheduled"
        VISITED = "visited", "Visited campus"
        APPLIED = "applied", "Applied"
        ADMITTED = "admitted", "Admitted"
        LOST = "lost", "Not joining"

    class Source(models.TextChoices):
        ENQUIRY = "enquiry", "Website enquiry"
        VISIT = "visit", "Website visit request"
        CONTACT = "contact", "Website contact form"
        PHONE = "phone", "Phone call"
        WALK_IN = "walk_in", "Walk-in"
        REFERRAL = "referral", "Referral"
        OTHER = "other", "Other"

    CLOSED_STAGES = (Stage.ADMITTED, Stage.LOST)

    name = models.CharField("parent / contact name", max_length=120)
    phone = models.CharField(max_length=30, blank=True, validators=[phone_validator])
    email = models.EmailField(max_length=254, blank=True)
    child_name = models.CharField(max_length=120, blank=True)
    grade = models.CharField("grade wanted", max_length=100, blank=True)
    source = models.CharField(max_length=10, choices=Source.choices, default=Source.OTHER)
    stage = models.CharField(max_length=16, choices=Stage.choices, default=Stage.NEW)
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="leads",
        limit_choices_to={"is_staff": True, "is_active": True},
    )
    next_follow_up = models.DateField(null=True, blank=True, help_text="When someone should contact this family next.")
    lost_reason = models.CharField("reason for not joining", max_length=200, blank=True)
    phone_digits = models.CharField(max_length=10, blank=True, editable=False, db_index=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.name

    def clean(self):
        if not self.phone and not self.email:
            raise ValidationError("Give a phone number or an email address, so the family can be contacted.")
        if self.stage == self.Stage.LOST and not self.lost_reason:
            raise ValidationError({"lost_reason": "Say briefly why the family is not joining."})

    def save(self, *args, **kwargs):
        self.phone_digits = phone_digits(self.phone)
        if self.email:
            self.email = self.email.strip().lower()
        super().save(*args, **kwargs)

    @property
    def is_open(self):
        return self.stage not in self.CLOSED_STAGES


class FollowUp(models.Model):
    """One entry in a lead's history: a contact by staff, a note, or something the system recorded."""

    class Kind(models.TextChoices):
        CALL = "call", "Phone call"
        WHATSAPP = "whatsapp", "WhatsApp"
        EMAIL = "email", "Email"
        SMS = "sms", "SMS"
        MEETING = "meeting", "Meeting / campus visit"
        NOTE = "note", "Note"
        SUBMISSION = "submission", "Form received"
        STAGE = "stage", "Stage changed"
        ASSIGNED = "assigned", "Assigned"
        CREATED = "created", "Lead added"

    class Outcome(models.TextChoices):
        REACHED = "reached", "Spoke to them"
        NO_ANSWER = "no_answer", "No answer"
        CALL_BACK = "call_back", "Asked to call back"
        LEFT_MESSAGE = "left_message", "Left a message"
        WRONG_NUMBER = "wrong_number", "Wrong number"

    # What counts as staff contacting the family ("how many times did we follow up?")
    CONTACT_KINDS = (Kind.CALL, Kind.WHATSAPP, Kind.EMAIL, Kind.SMS, Kind.MEETING)
    SYSTEM_KINDS = (Kind.SUBMISSION, Kind.STAGE, Kind.ASSIGNED, Kind.CREATED)

    lead = models.ForeignKey(Lead, on_delete=models.CASCADE, related_name="follow_ups")
    kind = models.CharField(max_length=12, choices=Kind.choices)
    outcome = models.CharField(max_length=14, choices=Outcome.choices, blank=True)
    note = models.TextField(max_length=3000, blank=True)
    staff = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="follow_ups"
    )
    happened_at = models.DateTimeField(default=timezone.now)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-happened_at", "-id"]
        verbose_name = "follow-up"
        verbose_name_plural = "follow-up history"

    def __str__(self):
        return f"{self.get_kind_display()} – {self.lead}"

    @property
    def is_contact(self):
        return self.kind in self.CONTACT_KINDS


class LeadSubmission(Submission):
    """A website form that belongs to a lead (job applications do not)."""

    lead = models.ForeignKey(Lead, null=True, blank=True, on_delete=models.SET_NULL, related_name="%(class)s_set")

    class Meta(Submission.Meta):
        abstract = True


class Enquiry(LeadSubmission):
    name = models.CharField(max_length=120)
    grade = models.CharField(max_length=50, blank=True)
    topic = models.CharField(max_length=100, blank=True)
    residency = models.CharField(max_length=50, blank=True)
    message = models.TextField(max_length=3000, blank=True)

    class Meta(LeadSubmission.Meta):
        verbose_name_plural = "enquiries"

    def __str__(self):
        return f"Enquiry from {self.name}"


class VisitRequest(LeadSubmission):
    class PreferredTime(models.TextChoices):
        MORNING = "morning", "Morning"
        AFTERNOON = "afternoon", "Afternoon"
        NONE = "none", "No preference"

    name = models.CharField(max_length=120)
    grade = models.CharField(max_length=50, blank=True)
    preferred_date = models.DateField(null=True, blank=True)
    preferred_time = models.CharField(max_length=10, choices=PreferredTime.choices, default=PreferredTime.NONE)
    message = models.TextField(max_length=3000, blank=True)

    def __str__(self):
        return f"Visit request from {self.name}"


class ContactMessage(LeadSubmission):
    first_name = models.CharField(max_length=80)
    last_name = models.CharField(max_length=80)
    enquiry_type = models.CharField(max_length=100)
    child_age_grade = models.CharField(max_length=100, blank=True)
    message = models.TextField(max_length=5000)

    def __str__(self):
        return f"Message from {self.first_name} {self.last_name}"


class JobApplication(Submission):
    name = models.CharField(max_length=120)
    role = models.CharField(max_length=200)
    cover_note = models.TextField(max_length=10000)
    lesson_url = models.URLField(max_length=500, blank=True)
    resume = models.FileField(
        upload_to=resume_upload_path, storage=private_storage, max_length=200, validators=[validate_resume]
    )
    resume_original_name = models.CharField(max_length=255, blank=True, editable=False)

    def __str__(self):
        return f"Application from {self.name} – {self.role}"
