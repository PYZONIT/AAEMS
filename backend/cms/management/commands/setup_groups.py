from django.contrib.auth.models import Group, Permission
from django.core.management.base import BaseCommand, CommandError

CONTENT_MODELS = ["sitesettings", "facility", "facilityimage", "galleryimage", "vacancy", "event", "faq", "contentblock"]
SUBMISSION_MODELS = ["enquiry", "visitrequest", "contactmessage", "jobapplication"]


class Command(BaseCommand):
    help = 'Create or refresh the "Content editors" and "Admissions office" staff groups. Run after migrate.'

    def handle(self, *args, **options):
        self.sync(
            "Content editors",
            [("cms", model, action) for model in CONTENT_MODELS for action in ("add", "change", "delete", "view")],
        )
        self.sync(
            "Admissions office",
            [("intake", model, action) for model in SUBMISSION_MODELS for action in ("view", "change")],
        )

    def sync(self, name, wanted):
        permissions = []
        for app_label, model, action in wanted:
            try:
                permissions.append(
                    Permission.objects.get(content_type__app_label=app_label, codename=f"{action}_{model}")
                )
            except Permission.DoesNotExist:
                raise CommandError(f"Permission {app_label}.{action}_{model} not found. Run migrate first.")
        group, created = Group.objects.get_or_create(name=name)
        group.permissions.set(permissions)
        verb = "Created" if created else "Updated"
        self.stdout.write(self.style.SUCCESS(f'{verb} group "{name}" with {len(permissions)} permissions.'))
