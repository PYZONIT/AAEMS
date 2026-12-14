"""Telling the website that content changed, so visitors see it at once.

The Next.js site caches what it reads from the CMS. After a publish (or any edit to a calendar item,
vacancy, photograph…) Django calls the site's /api/revalidate route with the shared secret and the cache tags
to drop. If the site cannot be reached, nothing is lost: the cache expires on its own within minutes.

Settings: FRONTEND_REVALIDATE_URL (e.g. http://nextjs:3000/api/revalidate in Docker) and CMS_SHARED_SECRET.
"""

import json
import logging
import threading
import urllib.request

from django.conf import settings
from django.db import transaction

log = logging.getLogger(__name__)


def is_configured():
    return bool(settings.FRONTEND_REVALIDATE_URL and settings.CMS_SHARED_SECRET)


def send(tags):
    """POST the tags now. Returns True when the website confirmed it."""
    if not is_configured():
        return False
    request = urllib.request.Request(
        settings.FRONTEND_REVALIDATE_URL,
        data=json.dumps({"tags": sorted(set(tags))}).encode(),
        headers={"Content-Type": "application/json", "X-CMS-Secret": settings.CMS_SHARED_SECRET},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=5) as response:
            return 200 <= response.status < 300
    except Exception as exc:  # the website being down must never break saving in the admin
        log.warning("Could not refresh the website cache (%s): %s", ", ".join(tags), exc)
        return False


def soon(*tags):
    """Revalidate in the background once the current transaction commits."""
    if is_configured():
        transaction.on_commit(lambda: threading.Thread(target=send, args=(tags,), daemon=True).start())
