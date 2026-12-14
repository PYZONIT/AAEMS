from django import forms
from django.contrib import admin
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import UploadedFile
from django.forms.models import BaseInlineFormSet
from django.utils.html import format_html

from .media import ACCEPTED, PHOTO_HELP, web_copy
from .models import FAQ, Event, Facility, FacilityImage, GalleryImage, MediaAsset, Page, SiteSettings, Vacancy
from .page_admin import PageAdmin

admin.site.register(Page, PageAdmin)


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    list_display = ["__str__", "admissions_open", "updated_at"]
    fieldsets = [
        (
            "Admissions",
            {
                "fields": ["admissions_open", "admissions_notice"],
                "description": "Phone numbers, email and address are edited under Website pages → Site-wide details.",
            },
        ),
    ]

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists() and super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False


ALT_LABEL = "Description, for people who cannot see it"
ALT_HELP = "What the photograph shows, in a few words. Screen readers read it aloud."


def photo(image, width=96, height=64):
    """A small preview, so staff can see which photograph they are changing (not just its file name)."""
    if not image:
        return "—"
    return format_html(
        '<img src="{}" alt="" width="{}" height="{}" style="object-fit:cover;border-radius:6px;display:block;background:#eef2ef">',
        image.url, width, height,
    )


class PhotoUploadForm(forms.ModelForm):
    """Holds a newly chosen photograph to the website's standard (cms.media.open_photo) and stores a
    resized WebP copy of it in place of the original. A photograph already saved is left as it is."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        field = self.fields["image"]
        field.widget.attrs["accept"] = ",".join(f"image/{kind.lower()}" for kind in sorted(ACCEPTED))
        field.help_text = field.help_text or PHOTO_HELP

    def clean_image(self):
        image = self.cleaned_data.get("image")
        if isinstance(image, UploadedFile):
            return web_copy(image)
        return image


class FacilityImageForm(PhotoUploadForm):
    class Meta:
        model = FacilityImage
        fields = ["image", "alt", "order"]
        labels = {"image": "Photograph", "alt": ALT_LABEL, "order": "Order"}


class FacilityImageFormSet(BaseInlineFormSet):
    """A campus space keeps at least one photograph: the campus tour shows it, and an empty space would
    otherwise fall back to a stand-in picture of somewhere else."""

    def clean(self):
        super().clean()
        if any(self.errors):
            return
        kept = [
            form for form in self.forms
            if form.cleaned_data and not form.cleaned_data.get("DELETE") and (form.cleaned_data.get("image") or form.instance.pk)
        ]
        if not kept:
            raise ValidationError("Add at least one photograph of this space. The campus tour shows it.")


class FacilityImageInline(admin.TabularInline):
    model = FacilityImage
    form = FacilityImageForm
    formset = FacilityImageFormSet
    extra = 1
    fields = ["preview", "image", "alt", "order"]
    readonly_fields = ["preview"]
    verbose_name = "photograph"
    verbose_name_plural = "Photographs (the first one is shown first)"

    @admin.display(description="")
    def preview(self, obj):
        return photo(obj.image if obj and obj.pk else None, 120, 80)


class LinesField(forms.CharField):
    """A list of short lines, typed one per line (stored as a JSON list)."""

    widget = forms.Textarea(attrs={"rows": 5})

    def prepare_value(self, value):
        if isinstance(value, list):
            return "\n".join(value)
        return value

    def to_python(self, value):
        return [line.strip() for line in (value or "").splitlines() if line.strip()]


class FacilityForm(forms.ModelForm):
    features = LinesField(
        label="Highlights", required=False,
        help_text="One per line. Each line shows with a small star beside it.",
    )

    class Meta:
        model = Facility
        fields = "__all__"
        labels = {
            "slug": "Web address name",
            "tagline": "Small label above the name",
            "order": "Order",
            "pin_x": "Pin across (%)",
            "pin_y": "Pin down (%)",
        }
        help_texts = {
            "slug": "Used in the page's address. Made from the name; it cannot be changed later.",
            "pin_x": "Set by clicking the photograph above. 0 is the left edge, 100 the right.",
            "pin_y": "0 is the top edge, 100 the bottom.",
        }


@admin.register(Facility)
class FacilityAdmin(admin.ModelAdmin):
    form = FacilityForm
    list_display = ["cover", "name", "zone", "order", "image_count"]
    list_display_links = ["cover", "name"]
    list_editable = ["order"]
    list_filter = ["zone"]
    search_fields = ["name", "tagline", "description"]
    ordering = ["order", "name"]
    inlines = [FacilityImageInline]
    fieldsets = [
        (None, {"fields": ["name", "zone", "tagline", "description", "features", "note"]}),
        ("Place on the campus map", {
            "fields": ["pin_map", ("pin_x", "pin_y")],
            "description": "Click (or tap) the aerial photograph where this space is, or drag its pin. Press Save to keep it.",
        }),
        ("Order and address", {"fields": ["order", "slug"], "classes": ["collapse"]}),
    ]

    class Media:
        css = {"all": ["aaems/admin/pin-picker.css"]}
        js = ["aaems/admin/pin-picker.js"]

    def get_readonly_fields(self, request, obj=None):
        # The website matches facilities by the address name: changing it would unlink the built-in text and pin
        return ["pin_map", "slug"] if obj else ["pin_map"]

    @admin.display(description="Campus map")
    def pin_map(self, obj):
        import json

        from .pin_map import map_data

        data = map_data(obj if obj and obj.pk else None)
        return format_html(
            '<div class="pin-picker" data-map="{}"><noscript>Turn on JavaScript to place the pin by clicking.</noscript></div>',
            json.dumps(data),
        )

    def get_prepopulated_fields(self, request, obj=None):
        return {} if obj else {"slug": ["name"]}


    @admin.display(description="")
    def cover(self, obj):
        first = obj.images.first()
        return photo(first.image if first else None)

    @admin.display(description="Photographs")
    def image_count(self, obj):
        return obj.images.count()


class GalleryImageForm(PhotoUploadForm):
    class Meta:
        model = GalleryImage
        fields = ["image", "caption", "alt", "category", "order"]
        labels = {"image": "Photograph", "caption": "Caption", "alt": ALT_LABEL, "category": "Group", "order": "Order"}
        help_texts = {
            "image": "To use a different photograph, choose a new file and press Save. " + PHOTO_HELP,
            "caption": "Shown under the photograph when it is opened.",
            "alt": ALT_HELP,
            "category": "The tab it appears under on the Campus Life page.",
            "order": "Lower numbers come first.",
        }


@admin.register(GalleryImage)
class GalleryImageAdmin(admin.ModelAdmin):
    form = GalleryImageForm
    list_display = ["thumb", "__str__", "category", "order"]
    list_display_links = ["thumb", "__str__"]
    list_editable = ["order"]
    list_filter = ["category"]
    search_fields = ["alt", "caption"]
    ordering = ["order", "id"]
    fields = ["preview", "image", "caption", "alt", "category", "order"]
    readonly_fields = ["preview"]

    @admin.display(description="")
    def thumb(self, obj):
        return photo(obj.image)

    @admin.display(description="Now showing")
    def preview(self, obj):
        if not obj or not obj.image:
            return "No photograph yet: choose one below."
        return format_html('<img src="{}" alt="" style="max-width:min(480px,100%);max-height:320px;width:auto;height:auto;border-radius:10px;display:block">', obj.image.url)


@admin.register(Vacancy)
class VacancyAdmin(admin.ModelAdmin):
    list_display = ["title", "section", "posts", "is_open", "order"]
    list_editable = ["posts", "is_open", "order"]
    list_filter = ["section", "is_open"]
    search_fields = ["title"]
    ordering = ["order", "id"]


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ["title", "start_date", "end_date", "category", "is_key_date", "tentative"]
    list_editable = ["is_key_date", "tentative"]
    list_filter = ["category", "is_key_date", "tentative"]
    search_fields = ["title"]
    date_hierarchy = "start_date"
    ordering = ["start_date", "id"]


@admin.register(FAQ)
class FAQAdmin(admin.ModelAdmin):
    list_display = ["question", "page", "order"]
    list_editable = ["order"]
    list_filter = ["page"]
    search_fields = ["question", "answer"]
    ordering = ["page", "order", "id"]


@admin.register(MediaAsset)
class MediaAssetAdmin(admin.ModelAdmin):
    """Photographs uploaded in the page editor. Deleting one here puts each page using it back to its original photograph."""

    list_display = ["thumbnail", "__str__", "size", "uploaded_by", "created_at"]
    list_display_links = ["thumbnail", "__str__"]
    search_fields = ["alt", "title"]
    fields = ["preview", "alt", "title", "size", "uploaded_by", "created_at"]
    readonly_fields = ["preview", "title", "size", "uploaded_by", "created_at"]

    def has_add_permission(self, request):
        return False  # uploaded from the page editor, which makes the WebP copies

    @admin.display(description="")
    def thumbnail(self, obj):
        return format_html('<img src="{}" alt="" width="72" height="48" style="object-fit:cover;border-radius:6px;display:block">', obj.url(obj.widths[0]))

    @admin.display(description="Photograph")
    def preview(self, obj):
        return format_html('<img src="{}" alt="" style="max-width:min(560px,100%);height:auto;border-radius:10px;display:block">', obj.url(1024))

    @admin.display(description="Size")
    def size(self, obj):
        return f"{obj.width} × {obj.height}"
