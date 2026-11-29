from rest_framework import serializers

from .models import FAQ, ContentBlock, Event, Facility, FacilityImage, GalleryImage, SiteSettings, Vacancy


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = [
            "admissions_open", "admissions_notice", "phone_primary", "phone_secondary",
            "email", "address_lines", "maps_url",
        ]


class FacilityImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = FacilityImage
        fields = ["image", "alt", "order"]


class FacilitySerializer(serializers.ModelSerializer):
    images = FacilityImageSerializer(many=True, read_only=True)

    class Meta:
        model = Facility
        fields = [
            "slug", "name", "zone", "tagline", "description", "features",
            "order", "pin_x", "pin_y", "images",
        ]


class GalleryImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = GalleryImage
        fields = ["id", "image", "alt", "caption", "category"]


class VacancySerializer(serializers.ModelSerializer):
    class Meta:
        model = Vacancy
        fields = ["id", "title", "section", "posts"]


class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = ["id", "title", "start_date", "end_date", "category", "is_key_date", "tentative"]


class FAQSerializer(serializers.ModelSerializer):
    class Meta:
        model = FAQ
        fields = ["id", "question", "answer", "page"]


class ContentBlockSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContentBlock
        fields = ["key", "page", "title", "body", "image"]
