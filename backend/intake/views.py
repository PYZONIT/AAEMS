from rest_framework import status
from rest_framework.generics import GenericAPIView
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle

from .leads import attach_safely
from .notifications import notify_office
from .serializers import (
    ContactMessageSerializer,
    EnquirySerializer,
    JobApplicationSerializer,
    VisitRequestSerializer,
)

HONEYPOT_FIELD = "website"


class SubmissionView(GenericAPIView):
    """Write-only public form endpoint: POST creates a record, nothing can be read back."""

    throttle_classes = [ScopedRateThrottle]
    detail = "Thank you. Your message has been received."

    def post(self, request):
        # Bots fill every field. Pretend it worked, store nothing.
        data = request.data
        if hasattr(data, "get") and str(data.get(HONEYPOT_FIELD) or "").strip():
            return Response({"id": None, "detail": self.detail}, status=status.HTTP_201_CREATED)

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        submission = serializer.save()
        attach_safely(submission)
        notify_office(submission, [name for name in serializer.fields if name != "resume"])
        return Response({"id": submission.pk, "detail": self.detail}, status=status.HTTP_201_CREATED)


class EnquiryView(SubmissionView):
    serializer_class = EnquirySerializer
    throttle_scope = "enquiries"
    detail = "Thank you. Your enquiry has been received and the school office will be in touch."


class VisitRequestView(SubmissionView):
    serializer_class = VisitRequestSerializer
    throttle_scope = "visit-requests"
    detail = "Thank you. Your visit request has been received and the school office will contact you to arrange a time."


class ContactMessageView(SubmissionView):
    serializer_class = ContactMessageSerializer
    throttle_scope = "contact-messages"
    detail = "Thank you. Your message has been received and the school office will reply as soon as it can."


class JobApplicationView(SubmissionView):
    serializer_class = JobApplicationSerializer
    throttle_scope = "job-applications"
    detail = "Thank you. Your application has been received."
