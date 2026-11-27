from django.urls import path

from . import views

urlpatterns = [
    path("site-settings/", views.SiteSettingsView.as_view(), name="site-settings"),
    path("facilities/", views.FacilityListView.as_view(), name="facilities"),
    path("gallery/", views.GalleryListView.as_view(), name="gallery"),
    path("vacancies/", views.VacancyListView.as_view(), name="vacancies"),
    path("events/", views.EventListView.as_view(), name="events"),
    path("faqs/", views.FAQListView.as_view(), name="faqs"),
    path("content/", views.ContentBlockListView.as_view(), name="content"),
]
