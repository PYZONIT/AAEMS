import os
import zipfile

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator

phone_validator = RegexValidator(
    r"^[0-9+()\-. ]{6,30}$",
    "Enter a valid phone number (digits, spaces and + - ( ) only).",
)

OLE_MAGIC = b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1"
GENERIC_TYPES = {"", "application/octet-stream"}
RESUME_CONTENT_TYPES = {
    ".pdf": {"application/pdf", "application/x-pdf"},
    ".doc": {"application/msword"},
    ".docx": {"application/vnd.openxmlformats-officedocument.wordprocessingml.document"},
}
RESUME_TYPE_ERROR = "Upload your résumé as a PDF, DOC or DOCX file."


def _is_docx(upload):
    try:
        with zipfile.ZipFile(upload) as archive:
            names = set(archive.namelist())
    except (zipfile.BadZipFile, OSError, ValueError):
        return False
    return "[Content_Types].xml" in names and "word/document.xml" in names


def validate_resume(upload):
    """Check size, extension, declared content type and the file's actual leading bytes."""
    if upload.size > settings.RESUME_MAX_BYTES:
        raise ValidationError("The résumé must be 5 MB or smaller.")
    if upload.size == 0:
        raise ValidationError("The uploaded file is empty.")

    extension = os.path.splitext(upload.name)[1].lower()
    if extension not in RESUME_CONTENT_TYPES:
        raise ValidationError(RESUME_TYPE_ERROR)

    # Browsers without a registered handler send a generic type; anything else must match the extension.
    declared = (getattr(upload, "content_type", "") or "").split(";")[0].strip().lower()
    if declared not in GENERIC_TYPES and declared not in RESUME_CONTENT_TYPES[extension]:
        raise ValidationError(RESUME_TYPE_ERROR)

    upload.seek(0)
    header = upload.read(8)
    upload.seek(0)
    if extension == ".pdf":
        genuine = header.startswith(b"%PDF-")
    elif extension == ".doc":
        genuine = header == OLE_MAGIC
    else:
        genuine = header.startswith(b"PK\x03\x04") and _is_docx(upload)
        upload.seek(0)
    if not genuine:
        raise ValidationError("The file's contents do not match its type. " + RESUME_TYPE_ERROR)
