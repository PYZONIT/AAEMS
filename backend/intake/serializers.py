from django.utils import timezone
from rest_framework import serializers

from .models import ContactMessage, Enquiry, JobApplication, VisitRequest


class EnquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = Enquiry
        fields = ["name", "email", "phone", "grade", "topic", "residency", "message"]


class VisitRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = VisitRequest
        fields = ["name", "email", "phone", "grade", "preferred_date", "preferred_time", "message"]

    def validate_preferred_date(self, value):
        if value and value < timezone.localdate():
            raise serializers.ValidationError("The preferred date cannot be in the past.")
        return value


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["first_name", "last_name", "email", "phone", "enquiry_type", "child_age_grade", "message"]


class JobApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobApplication
        fields = ["name", "email", "phone", "role", "cover_note", "lesson_url", "resume"]

    def create(self, validated_data):
        # Keep the applicant's file name for staff; the stored name is random.
        validated_data["resume_original_name"] = validated_data["resume"].name[:255]
        return super().create(validated_data)
