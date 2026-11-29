from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class SiteSettings(models.Model):
    """Single row holding site-wide facts (admissions status and contact details)."""

    admissions_open = models.BooleanField(default=False)
    admissions_notice = models.TextField(max_length=1000, blank=True)
    phone_primary = models.CharField(max_length=30, blank=True)
    phone_secondary = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)
    address_lines = models.JSONField(default=list, blank=True, help_text='A JSON list of lines, e.g. ["Line 1", "Line 2"].')
    maps_url = models.URLField(max_length=500, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "site settings"
        verbose_name_plural = "site settings"

    def __str__(self):
        return "Site settings"

    def clean(self):
        lines = self.address_lines
        if not isinstance(lines, list) or not all(isinstance(line, str) for line in lines):
            raise ValidationError({"address_lines": "Enter a JSON list of text lines."})

    def save(self, *args, **kwargs):
        self.pk = 1
        kwargs.pop("force_insert", None)  # there is only ever row 1: insert it or overwrite it
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        return 0, {}

    @classmethod
    def load(cls):
        """Return the settings row, or an unsaved blank one if it has not been created yet."""
        return cls.objects.filter(pk=1).first() or cls(pk=1)


class Facility(models.Model):
    class Zone(models.TextChoices):
        LEARN = "learn", "Learn"
        MAKE = "make", "Make"
        MOVE = "move", "Move"
        GROW = "grow", "Grow"
        LIVE = "live", "Live"

    slug = models.SlugField(max_length=80, unique=True)
    name = models.CharField(max_length=120)
    zone = models.CharField(max_length=10, choices=Zone.choices)
    tagline = models.CharField(max_length=200, blank=True)
    description = models.TextField(max_length=3000, blank=True)
    features = models.JSONField(default=list, blank=True, help_text='A JSON list of short lines, e.g. ["Robotics lab"].')
    order = models.PositiveIntegerField(default=0)
    pin_x = models.FloatField(
        null=True, blank=True, validators=[MinValueValidator(0), MaxValueValidator(100)],
        help_text="Horizontal position on the campus aerial photo, in percent (0-100).",
    )
    pin_y = models.FloatField(
        null=True, blank=True, validators=[MinValueValidator(0), MaxValueValidator(100)],
        help_text="Vertical position on the campus aerial photo, in percent (0-100).",
    )

    class Meta:
        ordering = ["order", "name"]
        verbose_name_plural = "facilities"

    def __str__(self):
        return self.name

    def clean(self):
        features = self.features
        if not isinstance(features, list) or not all(isinstance(item, str) for item in features):
            raise ValidationError({"features": "Enter a JSON list of text lines."})


class FacilityImage(models.Model):
    facility = models.ForeignKey(Facility, related_name="images", on_delete=models.CASCADE)
    image = models.ImageField(upload_to="facilities/")
    alt = models.CharField(max_length=200, blank=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.alt or self.image.name


class GalleryImage(models.Model):
    class Category(models.TextChoices):
        CAMPUS = "campus", "Campus"
        AERIAL = "aerial", "From the Air"
        LEARNING = "learning", "Learning"
        SPORT = "sport", "Sport"
        INNOVATION = "innovation", "Innovation"
        FARM = "farm", "Farm"

    image = models.ImageField(upload_to="gallery/")
    alt = models.CharField(max_length=200)
    caption = models.CharField(max_length=200, blank=True)
    category = models.CharField(max_length=12, choices=Category.choices)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.caption or self.alt


class Vacancy(models.Model):
    class Section(models.TextChoices):
        PRIMARY = "primary", "Primary"
        SECONDARY = "secondary", "Secondary"
        OPERATIONS = "operations", "Operations"

    title = models.CharField(max_length=200)
    section = models.CharField(max_length=12, choices=Section.choices)
    posts = models.PositiveSmallIntegerField(default=1)
    is_open = models.BooleanField(default=True, help_text="Only open vacancies appear on the website.")
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]
        verbose_name_plural = "vacancies"
        constraints = [models.UniqueConstraint(fields=["title", "section"], name="unique_vacancy_title_section")]

    def __str__(self):
        return f"{self.title} ({self.get_section_display()})"


class Event(models.Model):
    class Category(models.TextChoices):
        HOLIDAY = "holiday", "Holiday"
        EXAM = "exam", "Examination"
        PTM = "ptm", "PTM"
        EVENT = "event", "Event"
        TERM = "term", "Term"

    title = models.CharField(max_length=200)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True, help_text="Leave empty for a single-day item.")
    category = models.CharField(max_length=10, choices=Category.choices)
    is_key_date = models.BooleanField(default=False)
    tentative = models.BooleanField(default=False)

    class Meta:
        ordering = ["start_date", "id"]
        indexes = [models.Index(fields=["start_date"])]

    def __str__(self):
        return f"{self.start_date:%d %b %Y} – {self.title}"

    def clean(self):
        if self.end_date and self.start_date and self.end_date < self.start_date:
            raise ValidationError({"end_date": "The end date cannot be before the start date."})


class FAQ(models.Model):
    class Page(models.TextChoices):
        ADMISSIONS = "admissions", "Admissions"
        WHY_IB = "why-ib", "Why the IB?"

    question = models.CharField(max_length=300)
    answer = models.TextField(max_length=5000)
    page = models.CharField(max_length=20, choices=Page.choices)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["page", "order", "id"]
        verbose_name = "FAQ"
        verbose_name_plural = "FAQs"

    def __str__(self):
        return self.question


class ContentBlock(models.Model):
    """A generic editable piece of page content, looked up by key."""

    key = models.SlugField(max_length=100, unique=True)
    page = models.CharField(max_length=50, help_text="Page this block belongs to, e.g. home, campus, admissions.")
    title = models.CharField(max_length=200, blank=True)
    body = models.TextField(max_length=20000, blank=True)
    image = models.ImageField(upload_to="content/", null=True, blank=True)

    class Meta:
        ordering = ["page", "key"]

    def __str__(self):
        return self.key
