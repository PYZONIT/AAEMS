from django.contrib import admin

from .models import FAQ, ContentBlock, Event, Facility, FacilityImage, GalleryImage, SiteSettings, Vacancy


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    list_display = ["__str__", "admissions_open", "phone_primary", "email", "updated_at"]
    fieldsets = [
        ("Admissions", {"fields": ["admissions_open", "admissions_notice"]}),
        ("Contact", {"fields": ["phone_primary", "phone_secondary", "email", "address_lines", "maps_url"]}),
    ]

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists() and super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False


class FacilityImageInline(admin.TabularInline):
    model = FacilityImage
    extra = 1
    fields = ["image", "alt", "order"]


@admin.register(Facility)
class FacilityAdmin(admin.ModelAdmin):
    list_display = ["name", "zone", "order", "pin_x", "pin_y", "image_count"]
    list_editable = ["order"]
    list_filter = ["zone"]
    search_fields = ["name", "tagline", "description"]
    prepopulated_fields = {"slug": ["name"]}
    ordering = ["order", "name"]
    inlines = [FacilityImageInline]

    @admin.display(description="Images")
    def image_count(self, obj):
        return obj.images.count()


@admin.register(GalleryImage)
class GalleryImageAdmin(admin.ModelAdmin):
    list_display = ["__str__", "category", "order", "image"]
    list_editable = ["order"]
    list_filter = ["category"]
    search_fields = ["alt", "caption"]
    ordering = ["order", "id"]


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


@admin.register(ContentBlock)
class ContentBlockAdmin(admin.ModelAdmin):
    list_display = ["key", "page", "title"]
    list_filter = ["page"]
    search_fields = ["key", "title", "body"]
    ordering = ["page", "key"]
