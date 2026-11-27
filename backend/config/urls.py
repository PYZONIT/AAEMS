from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

admin.site.site_header = "AAEMS website administration"
admin.site.site_title = "AAEMS CMS"
admin.site.index_title = "Content and submissions"

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/", include("cms.urls")),
    path("api/v1/", include("intake.urls")),
]

if settings.DEBUG:
    # In production the web server serves MEDIA_ROOT. PRIVATE_MEDIA_ROOT is never served.
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
