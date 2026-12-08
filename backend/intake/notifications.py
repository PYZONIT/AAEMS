import logging

from django.conf import settings
from django.core.mail import EmailMessage

logger = logging.getLogger(__name__)


def notify_office(submission, fields):
    """Email the office about a new submission. Never raises: a mail problem must not fail the request."""
    try:
        kind = submission._meta.verbose_name.capitalize()
        lines = [f"New {submission._meta.verbose_name} received through the website.", ""]
        for field in fields:
            label = submission._meta.get_field(field).verbose_name.capitalize()
            value = getattr(submission, field)
            lines.append(f"{label}: {value if value not in (None, '') else '-'}")
        if hasattr(submission, "resume_original_name"):
            lines.append(f"Résumé: {submission.resume_original_name} (download it from the admin)")
        lines += ["", f"Reference: #{submission.pk}", "Open the admin to follow up."]
        # Collapse whitespace so user input can never inject headers into the subject.
        subject = " ".join(f"[AAEMS website] {kind}: {submission}".split())[:200]
        EmailMessage(
            subject=subject,
            body="\n".join(lines),
            # Applications carry a CV: they go to the recruitment team (A7)
            to=[settings.CAREERS_EMAIL if hasattr(submission, "resume_original_name") else settings.NOTIFY_EMAIL],
            reply_to=[submission.email],
        ).send()
    except Exception:
        logger.exception("Could not send the notification email for %s #%s", type(submission).__name__, submission.pk)
