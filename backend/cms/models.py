from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class SiteSettings(models.Model):
    """Single row holding the admissions status. (Contact details are edited under Website pages → Site-wide.)"""

    admissions_open = models.BooleanField(default=False)
    admissions_notice = models.TextField(max_length=1000, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "site settings"
        verbose_name_plural = "site settings"

    def __str__(self):
        return "Site settings"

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
    note = models.CharField(
        max_length=200, blank=True,
        help_text="A small note under the description, for example to say a photograph is a stand-in. Leave empty to show none.",
    )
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


class MediaAsset(models.Model):
    """A photograph uploaded through the page editor, stored as WebP copies in several widths (see cms.media)."""

    uid = models.CharField(max_length=32, unique=True, editable=False)
    title = models.CharField(max_length=200, blank=True, help_text="The file name it was uploaded with.")
    alt = models.CharField(
        "description", max_length=250, blank=True,
        help_text="What the photograph shows, for people who cannot see it. Used wherever the photograph appears.",
    )
    width = models.PositiveIntegerField(editable=False)
    height = models.PositiveIntegerField(editable=False)
    widths = models.JSONField(default=list, editable=False)
    uploaded_by = models.ForeignKey("auth.User", null=True, blank=True, on_delete=models.SET_NULL, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]
        verbose_name = "uploaded photograph"

    def __str__(self):
        return self.alt or self.title or self.uid

    def file_name(self, width):
        return f"content/{self.uid}-{width}.webp"

    def url(self, width=None):
        from django.core.files.storage import default_storage

        widths = self.widths or [self.width]
        w = width if width in widths else widths[min(1, len(widths) - 1)]
        return default_storage.url(self.file_name(w))

    def as_image(self):
        """The file details the website needs to draw it: a URL per width, and its proportions."""
        return {"urls": {str(w): self.url(w) for w in self.widths}, "w": self.width, "h": self.height}


class Page(models.Model):
    """The content of one website page (cms.pages registry), as published and as a working draft.

    `published` is what visitors see; `draft` holds unpublished edits (None when there are none). Both are
    documents of the page's schema; missing values fall back to the schema's defaults. `version` goes up with
    every change so two editors cannot silently overwrite each other's work.
    """

    slug = models.SlugField(max_length=50, primary_key=True)
    published = models.JSONField(default=dict, blank=True)
    draft = models.JSONField(null=True, blank=True)
    version = models.PositiveIntegerField(default=0)
    published_at = models.DateTimeField(null=True, blank=True)
    published_by = models.ForeignKey("auth.User", null=True, blank=True, on_delete=models.SET_NULL, related_name="+")
    draft_saved_at = models.DateTimeField(null=True, blank=True)
    draft_saved_by = models.ForeignKey("auth.User", null=True, blank=True, on_delete=models.SET_NULL, related_name="+")

    class Meta:
        ordering = ["slug"]
        verbose_name = "website page"
        permissions = [("publish_page", "Can publish website pages")]

    def __str__(self):
        from cms.pages import get_page

        schema = get_page(self.slug)
        return schema.title if schema else self.slug


class PageRevision(models.Model):
    """A published version of a page, kept so an editor can look back and restore it."""

    page = models.ForeignKey(Page, related_name="revisions", on_delete=models.CASCADE)
    data = models.JSONField()
    note = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey("auth.User", null=True, blank=True, on_delete=models.SET_NULL, related_name="+")

    class Meta:
        ordering = ["-created_at", "-id"]
        get_latest_by = "created_at"

    def __str__(self):
        return f"{self.page_id} · {self.created_at:%d %b %Y %H:%M}"
