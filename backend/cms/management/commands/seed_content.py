import shutil
from datetime import date
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import transaction

from cms.models import FAQ, Event, Facility, FacilityImage, GalleryImage, SiteSettings, Vacancy
from cms.seed.content import FACILITIES, FAQS, GALLERY, SITE_SETTINGS, VACANCIES
from cms.seed.events import EVENTS


class Command(BaseCommand):
    help = (
        "Load the verified site content (site settings, facilities, gallery, vacancies, calendar, FAQs). "
        "Safe to run repeatedly: existing records are left alone unless --reset is given."
    )

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Overwrite seeded records with the verified content, discarding edits made in the admin.",
        )
        parser.add_argument(
            "--images-dir",
            default=None,
            help="Folder holding the site photographs (default: ../frontend/public/images).",
        )

    def handle(self, *args, **options):
        self.reset = options["reset"]
        self.images_dir = Path(options["images_dir"] or settings.SEED_IMAGES_DIR)
        self.created = 0
        self.updated = 0
        self.missing_images = []

        with transaction.atomic():
            self.seed_site_settings()
            self.seed_facilities()
            self.seed_gallery()
            self.seed_vacancies()
            self.seed_events()
            self.seed_faqs()

        for name in self.missing_images:
            self.stderr.write(self.style.WARNING(f"Image not found, skipped: {self.images_dir / name}"))
        self.stdout.write(self.style.SUCCESS(f"Seed complete: {self.created} created, {self.updated} updated."))

    def upsert(self, model, lookup, defaults):
        """Create the record if missing; overwrite an existing one only with --reset."""
        obj, created = model.objects.get_or_create(**lookup, defaults=defaults)
        if created:
            self.created += 1
        elif self.reset and any(getattr(obj, field) != value for field, value in defaults.items()):
            for field, value in defaults.items():
                setattr(obj, field, value)
            obj.save()
            self.updated += 1
        return obj

    def seed_site_settings(self):
        self.upsert(SiteSettings, {"pk": 1}, SITE_SETTINGS)

    def seed_facilities(self):
        for order, data in enumerate(FACILITIES, start=1):
            defaults = {key: data[key] for key in ("name", "zone", "tagline", "description", "features")}
            defaults["order"] = order
            defaults["note"] = data.get("note", "")
            defaults["pin_x"], defaults["pin_y"] = data["pin"] or (None, None)
            facility = self.upsert(Facility, {"slug": data["slug"]}, defaults)
            for image_order, (file_name, alt) in enumerate(data["images"], start=1):
                self.seed_facility_image(facility, file_name, alt, image_order)

    def copy_image(self, file_name, folder):
        """Copy a site photograph into MEDIA_ROOT/<folder>/ once; return its stored name, or None if missing."""
        stored_name = f"{folder}/{file_name}"
        source = self.images_dir / file_name
        target = Path(settings.MEDIA_ROOT) / stored_name
        if not target.exists():
            if not source.is_file():
                self.missing_images.append(file_name)
                return None
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, target)
        return stored_name

    def seed_facility_image(self, facility, file_name, alt, order):
        stored_name = self.copy_image(file_name, "facilities")
        if stored_name:
            self.upsert(FacilityImage, {"facility": facility, "image": stored_name}, {"alt": alt, "order": order})

    def seed_gallery(self):
        for order, (file_name, category, caption, alt) in enumerate(GALLERY, start=1):
            stored_name = self.copy_image(file_name, "gallery")
            if stored_name:
                self.upsert(
                    GalleryImage,
                    {"image": stored_name},
                    {"alt": alt, "caption": caption, "category": category, "order": order},
                )

    def seed_vacancies(self):
        for order, (title, section, posts) in enumerate(VACANCIES, start=1):
            self.upsert(Vacancy, {"title": title, "section": section}, {"posts": posts, "order": order})

    def seed_events(self):
        for start, end, title, category, is_key_date, tentative in EVENTS:
            start = date.fromisoformat(start)
            end = date.fromisoformat(end) if end else None
            self.upsert(
                Event,
                {"title": title, "start_date": start},
                {"end_date": end, "category": category, "is_key_date": is_key_date, "tentative": tentative},
            )

    def seed_faqs(self):
        orders = {}
        for page, question, answer in FAQS:
            orders[page] = orders.get(page, 0) + 1
            self.upsert(FAQ, {"page": page, "question": question}, {"answer": answer, "order": orders[page]})
