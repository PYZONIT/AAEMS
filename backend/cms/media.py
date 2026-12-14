"""Turning an uploaded photograph into the website's standard: WebP, sRGB, no metadata, several widths.

Editors can upload a photograph straight from a phone or camera. It is turned the right way up, stripped of
its metadata (which can include where it was taken), and saved as WebP copies in the widths the website asks
for, never wider than the original. The original file is not kept.
"""

import uuid
from io import BytesIO

from django.core.exceptions import ValidationError
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from PIL import Image, ImageOps, UnidentifiedImageError

from .models import MediaAsset

WIDTHS = (400, 640, 1024, 1600, 2400)  # 400: small cards on phones
MAX_UPLOAD_BYTES = 20 * 1024 * 1024
MAX_PIXELS = 60_000_000
MIN_WIDTH = 400
ACCEPTED = {"JPEG", "PNG", "WEBP"}


PHOTO_HELP = "A JPEG, PNG or WebP photograph, up to 20 MB and at least 400 pixels wide. It is resized and compressed for the website when you press Save."


def open_photo(upload):
    """The upload as an upright RGB(A) image, after the website's checks; raises ValidationError.

    The standard for every photograph the admin accepts: JPEG, PNG or WebP, at most 20 MB and 60 megapixels,
    at least 400 pixels wide. (nginx refuses request bodies over 20 MB before they reach Django.)
    """
    if upload.size > MAX_UPLOAD_BYTES:
        raise ValidationError(f"This file is {max(1, round(upload.size / (1024 * 1024)))} MB. Photographs can be up to 20 MB.")
    try:
        upload.seek(0)
        image = Image.open(upload)
        if image.format not in ACCEPTED:
            raise ValidationError("Upload a JPEG, PNG or WebP photograph.")
        if image.width * image.height > MAX_PIXELS:
            raise ValidationError("This photograph is too large to process. Export it at 6000 pixels wide or less.")
        image.load()
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        raise ValidationError("This file could not be read as a photograph. Upload a JPEG, PNG or WebP file.")

    image = ImageOps.exif_transpose(image)
    if image.width < MIN_WIDTH:
        raise ValidationError(f"This photograph is only {image.width} pixels wide. Use one at least {MIN_WIDTH} pixels wide so it stays sharp.")
    has_alpha = image.mode in ("RGBA", "LA") or (image.mode == "P" and "transparency" in image.info)
    return image.convert("RGBA" if has_alpha else "RGB")


def web_copy(upload):
    """One WebP copy of an upload, at most 2400 pixels wide and without metadata, for the image fields of
    Facilities and Gallery (which keep a single file). Returns a file ready to assign; raises ValidationError."""
    from pathlib import Path

    from django.core.files.uploadedfile import SimpleUploadedFile

    image = open_photo(upload)
    if image.width > WIDTHS[-1]:
        image = image.resize((WIDTHS[-1], round(image.height * WIDTHS[-1] / image.width)), Image.LANCZOS)
    buffer = BytesIO()
    image.save(buffer, "WEBP", quality=82, method=5)
    stem = Path(getattr(upload, "name", "") or "photo").stem[:80] or "photo"
    return SimpleUploadedFile(f"{stem}.webp", buffer.getvalue(), content_type="image/webp")


def process_upload(upload, user=None, alt=""):
    """Validate and store an uploaded image file. Returns the MediaAsset; raises ValidationError."""
    image = open_photo(upload)

    widths = [w for w in WIDTHS if w < image.width] + [min(image.width, WIDTHS[-1])]
    widths = sorted(set(widths))
    asset = MediaAsset(
        uid=uuid.uuid4().hex,
        title=(getattr(upload, "name", "") or "")[:200],
        alt=" ".join(alt.split())[:250],
        width=min(image.width, WIDTHS[-1]),
        height=round(image.height * min(image.width, WIDTHS[-1]) / image.width),
        widths=widths,
        uploaded_by=user if user and user.is_authenticated else None,
    )
    saved = []
    try:
        for w in widths:
            copy = image if w == image.width else image.resize((w, round(image.height * w / image.width)), Image.LANCZOS)
            buffer = BytesIO()
            copy.save(buffer, "WEBP", quality=82, method=5)
            saved.append(default_storage.save(asset.file_name(w), ContentFile(buffer.getvalue())))
        asset.save()
    except Exception:
        for name in saved:
            default_storage.delete(name)
        raise
    return asset


def delete_files(asset):
    for w in asset.widths:
        default_storage.delete(asset.file_name(w))


SHARE_SIZE = (1200, 630)


def share_image(image):
    """The sharing picture (1200 × 630 JPEG) for a page photograph value, made once and then served from the cache.

    Library photographs are read from the website's own files (settings.PHOTO_FILES_DIR), uploads from storage.
    Returns the file path, or None when the value has no photograph or its file is missing.
    """
    import hashlib
    from pathlib import Path

    from django.conf import settings

    from .pages.library import photo_library

    source = None
    if image.get("upload") is not None:
        asset = MediaAsset.objects.filter(pk=image["upload"]).first()
        if asset and asset.widths:
            source = Path(default_storage.path(asset.file_name(max(asset.widths))))
    elif image.get("asset") in photo_library():
        widths = photo_library()[image["asset"]].get("widths") or []
        if widths:
            source = Path(settings.PHOTO_FILES_DIR) / "opt" / f"{image['asset']}-{max(widths)}.webp"
    if source is None or not source.exists():
        return None

    position = str(image.get("position") or "50% 50%")
    key = hashlib.sha1(f"{source}|{source.stat().st_mtime}|{position}".encode()).hexdigest()[:20]
    out = Path(settings.MEDIA_ROOT) / "share" / f"{key}.jpg"
    if out.exists():
        return out

    with Image.open(source) as img:
        img = img.convert("RGB")
        w, h = img.size
        target = SHARE_SIZE[0] / SHARE_SIZE[1]
        cw, ch = (w, round(w / target)) if w / h <= target else (round(h * target), h)
        try:
            fx, fy = (float(p.rstrip("%")) / 100 for p in position.split())
        except ValueError:
            fx = fy = 0.5
        left = min(max(round(fx * w - cw / 2), 0), w - cw)
        top = min(max(round(fy * h - ch / 2), 0), h - ch)
        frame = img.crop((left, top, left + cw, top + ch)).resize(SHARE_SIZE, Image.LANCZOS)
        out.parent.mkdir(parents=True, exist_ok=True)
        frame.save(out, "JPEG", quality=84, optimize=True, progressive=True)
    return out
