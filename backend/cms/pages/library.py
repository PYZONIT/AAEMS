"""The site's own photographs, which editors can choose from without uploading anything.

The list is the frontend's manifest (frontend/src/data/images.json): the files live in the frontend at
/images/opt/<key>-<width>.webp. The Django image gets a copy of the manifest at build time (see
docker/django/Dockerfile), so the admin knows the same photographs the website has.
"""

import json
from functools import lru_cache

from django.conf import settings


@lru_cache(maxsize=1)
def photo_library():
    try:
        with open(settings.PHOTO_LIBRARY_FILE, encoding="utf-8") as fh:
            return json.load(fh)
    except (OSError, ValueError):
        return {}


def library_url(key, width=None):
    meta = photo_library().get(key)
    if not meta:
        return ""
    widths = meta["widths"]
    w = width if width in widths else widths[min(1, len(widths) - 1)]
    return f"{settings.FRONTEND_URL}/images/opt/{key}-{w}.webp"


def library_for_editor():
    """Every library photograph with a thumbnail and preview address, for the photo picker."""
    return [
        {
            "asset": key,
            "alt": meta["alt"],
            "w": meta["w"],
            "h": meta["h"],
            "thumb": library_url(key, meta["widths"][0]),
            "preview": library_url(key, meta["widths"][min(1, len(meta["widths"]) - 1)]),
        }
        for key, meta in photo_library().items()
    ]
