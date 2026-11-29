import os
import uuid

from django.conf import settings
from django.core.files.storage import FileSystemStorage
from django.utils import timezone
from django.utils.deconstruct import deconstructible


@deconstructible
class PrivateStorage(FileSystemStorage):
    """Files kept outside MEDIA_ROOT with no public URL. Staff fetch them through an admin view."""

    @property
    def base_location(self):
        return settings.PRIVATE_MEDIA_ROOT

    @property
    def location(self):
        return os.path.abspath(settings.PRIVATE_MEDIA_ROOT)

    def url(self, name):
        raise ValueError("Private files have no public URL.")


private_storage = PrivateStorage()


def resume_upload_path(instance, filename):
    """Random, non-guessable stored name; only the (validated) extension is kept."""
    extension = os.path.splitext(filename)[1].lower()
    return f"resumes/{timezone.now():%Y/%m}/{uuid.uuid4().hex}{extension}"
