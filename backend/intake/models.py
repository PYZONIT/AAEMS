from django.db import models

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


class Enquiry(Submission):
    name = models.CharField(max_length=120)
    grade = models.CharField(max_length=50, blank=True)
    topic = models.CharField(max_length=100, blank=True)
    residency = models.CharField(max_length=50, blank=True)
    message = models.TextField(max_length=3000, blank=True)

    class Meta(Submission.Meta):
        verbose_name_plural = "enquiries"

    def __str__(self):
        return f"Enquiry from {self.name}"


class VisitRequest(Submission):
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


class ContactMessage(Submission):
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
