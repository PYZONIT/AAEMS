from django.urls import path

from . import views

urlpatterns = [
    path("enquiries/", views.EnquiryView.as_view(), name="enquiries"),
    path("visit-requests/", views.VisitRequestView.as_view(), name="visit-requests"),
    path("contact-messages/", views.ContactMessageView.as_view(), name="contact-messages"),
    path("job-applications/", views.JobApplicationView.as_view(), name="job-applications"),
]
