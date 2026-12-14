import shutil
import tempfile
from datetime import date
from io import StringIO
from pathlib import Path

from django.contrib.auth.models import Group
from django.core.cache import cache
from django.core.management import call_command
from django.test import TestCase, override_settings

from cms.models import FAQ, Event, Facility, FacilityImage, GalleryImage, SiteSettings, Vacancy
from cms.seed.content import FACILITIES, GALLERY, SITE_SETTINGS

TEMP_ROOT = Path(tempfile.mkdtemp(prefix="aaems-cms-tests-"))


def tearDownModule():
    shutil.rmtree(TEMP_ROOT, ignore_errors=True)


# MEDIA_URL is pinned so the expected image links do not depend on DJANGO_MEDIA_URL (Docker sets it).
@override_settings(SECURE_SSL_REDIRECT=False, MEDIA_ROOT=TEMP_ROOT / "media", MEDIA_URL="/media/")
class ApiTestCase(TestCase):
    def setUp(self):
        cache.clear()

    def get(self, path, **params):
        return self.client.get(f"/api/v1/{path}", params)


class SiteSettingsTests(ApiTestCase):
    def test_shape(self):
        SiteSettings.objects.create(**SITE_SETTINGS)
        response = self.get("site-settings/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), SITE_SETTINGS)
        self.assertIs(response.json()["admissions_open"], False)

    def test_returns_blank_object_before_seeding_without_creating_a_row(self):
        response = self.get("site-settings/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(set(response.json()), set(SITE_SETTINGS))
        self.assertFalse(SiteSettings.objects.exists())

    def test_is_a_singleton(self):
        SiteSettings.objects.create(admissions_notice="one")
        SiteSettings.objects.create(admissions_notice="two")
        self.assertEqual(SiteSettings.objects.count(), 1)
        self.assertEqual(SiteSettings.objects.get().admissions_notice, "two")


class FacilityTests(ApiTestCase):
    def test_shape(self):
        facility = Facility.objects.create(
            slug="organic-farm", name="Organic Farm", zone="grow", tagline="Grounded in the Earth",
            description="Farm.", features=["Grown organically, on campus"], order=2, pin_x=12.5, pin_y=80,
        )
        FacilityImage.objects.create(facility=facility, image="facilities/b.jpg", alt="B", order=2)
        FacilityImage.objects.create(facility=facility, image="facilities/a.jpg", alt="A", order=1)
        Facility.objects.create(slug="hostels", name="Hostels", zone="live", order=1)

        response = self.get("facilities/")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIsInstance(data, list)
        self.assertEqual([item["slug"] for item in data], ["hostels", "organic-farm"])

        hostels, farm = data
        self.assertEqual(
            set(farm),
            {"slug", "name", "zone", "tagline", "description", "features", "note", "order", "pin_x", "pin_y", "images"},
        )
        self.assertEqual(farm["features"], ["Grown organically, on campus"])
        self.assertEqual((farm["pin_x"], farm["pin_y"]), (12.5, 80.0))
        self.assertEqual(
            farm["images"],
            [
                {"image": "http://testserver/media/facilities/a.jpg", "alt": "A", "order": 1},
                {"image": "http://testserver/media/facilities/b.jpg", "alt": "B", "order": 2},
            ],
        )
        self.assertIsNone(hostels["pin_x"])
        self.assertIsNone(hostels["pin_y"])
        self.assertEqual(hostels["images"], [])


class GalleryTests(ApiTestCase):
    def setUp(self):
        super().setUp()
        GalleryImage.objects.create(image="gallery/a.jpg", alt="Archery", caption="Focus", category="sport")
        GalleryImage.objects.create(image="gallery/f.jpg", alt="Farm", category="farm")

    def test_shape(self):
        data = self.get("gallery/").json()
        self.assertEqual(len(data), 2)
        self.assertEqual(set(data[0]), {"id", "image", "alt", "caption", "category"})
        self.assertEqual(data[0]["image"], "http://testserver/media/gallery/a.jpg")

    def test_category_filter(self):
        data = self.get("gallery/", category="farm").json()
        self.assertEqual([item["alt"] for item in data], ["Farm"])

    def test_unknown_category_is_rejected(self):
        response = self.get("gallery/", category="nope")
        self.assertEqual(response.status_code, 400)
        self.assertIn("category", response.json())


class VacancyTests(ApiTestCase):
    def test_lists_only_open_vacancies(self):
        Vacancy.objects.create(title="Accountant", section="operations", posts=1, order=2)
        Vacancy.objects.create(title="PYP homeroom teacher", section="primary", posts=5, order=1)
        Vacancy.objects.create(title="Filled role", section="secondary", is_open=False)
        data = self.get("vacancies/").json()
        self.assertEqual([item["title"] for item in data], ["PYP homeroom teacher", "Accountant"])
        self.assertEqual(set(data[0]), {"id", "title", "section", "posts"})
        self.assertEqual(data[0]["posts"], 5)


class EventTests(ApiTestCase):
    def setUp(self):
        super().setUp()
        Event.objects.create(
            title="Summer Vacation", start_date=date(2026, 5, 2), end_date=date(2026, 6, 13),
            category="holiday", is_key_date=True,
        )
        Event.objects.create(title="English Day", start_date=date(2026, 7, 14), category="event")
        Event.objects.create(title="First PTM & Open House", start_date=date(2026, 8, 31), category="ptm", is_key_date=True)
        Event.objects.create(title="Holiday – Eid ul-Fitr", start_date=date(2027, 3, 10), category="holiday", tentative=True)

    def titles(self, **params):
        response = self.get("events/", **params)
        self.assertEqual(response.status_code, 200)
        return [item["title"] for item in response.json()["results"]]

    def test_shape_is_paginated(self):
        data = self.get("events/").json()
        self.assertEqual(set(data), {"count", "next", "previous", "results"})
        self.assertEqual(data["count"], 4)
        first = data["results"][0]
        self.assertEqual(set(first), {"id", "title", "start_date", "end_date", "category", "is_key_date", "tentative"})
        self.assertEqual((first["start_date"], first["end_date"]), ("2026-05-02", "2026-06-13"))
        self.assertIsNone(data["results"][1]["end_date"])
        self.assertIs(data["results"][3]["tentative"], True)

    def test_page_size_is_100(self):
        Event.objects.bulk_create(
            Event(title=f"Item {n}", start_date=date(2028, 1, 1), category="event") for n in range(100)
        )
        data = self.get("events/").json()
        self.assertEqual(data["count"], 104)
        self.assertEqual(len(data["results"]), 100)
        self.assertIsNotNone(data["next"])
        self.assertEqual(len(self.get("events/", page=2).json()["results"]), 4)
        self.assertEqual(len(self.get("events/", page_size=500).json()["results"]), 104)

    def test_category_filter(self):
        self.assertEqual(self.titles(category="holiday"), ["Summer Vacation", "Holiday – Eid ul-Fitr"])

    def test_key_filter(self):
        self.assertEqual(self.titles(key="1"), ["Summer Vacation", "First PTM & Open House"])

    def test_from_and_to_filters(self):
        self.assertEqual(self.titles(**{"from": "2026-07-14"})[0], "English Day")
        self.assertEqual(self.titles(to="2026-07-14"), ["Summer Vacation", "English Day"])
        self.assertEqual(self.titles(**{"from": "2026-07-01", "to": "2026-12-31"}), ["English Day", "First PTM & Open House"])

    def test_from_includes_a_range_still_in_progress(self):
        self.assertIn("Summer Vacation", self.titles(**{"from": "2026-06-01"}))
        self.assertNotIn("Summer Vacation", self.titles(**{"from": "2026-06-14"}))

    def test_bad_parameters_are_rejected(self):
        for params in ({"from": "14-07-2026"}, {"to": "2026-02-30"}, {"category": "party"}):
            with self.subTest(params=params):
                self.assertEqual(self.get("events/", **params).status_code, 400)


class FaqAndContentTests(ApiTestCase):
    def test_faqs_shape_and_page_filter(self):
        FAQ.objects.create(question="Q1?", answer="A1", page="admissions", order=1)
        FAQ.objects.create(question="Q2?", answer="A2", page="why-ib", order=1)
        data = self.get("faqs/").json()
        self.assertEqual(len(data), 2)
        self.assertEqual(set(data[0]), {"id", "question", "answer", "page"})
        self.assertEqual([item["question"] for item in self.get("faqs/", page="why-ib").json()], ["Q2?"])
        self.assertEqual([item["question"] for item in self.get("faqs/", page="admissions").json()], ["Q1?"])
        self.assertEqual(self.get("faqs/", page="other").status_code, 400)


class ReadOnlyTests(ApiTestCase):
    def test_content_endpoints_reject_writes(self):
        for path in ("site-settings", "facilities", "gallery", "vacancies", "events", "faqs", "pages/about"):
            for method in ("post", "put", "patch", "delete"):
                with self.subTest(path=path, method=method):
                    response = getattr(self.client, method)(f"/api/v1/{path}/", {}, content_type="application/json")
                    self.assertEqual(response.status_code, 405)


class SeedContentTests(ApiTestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        # Stand-in photographs, so the test does not depend on the frontend folder.
        cls.images_dir = TEMP_ROOT / "seed-images"
        cls.images_dir.mkdir(parents=True, exist_ok=True)
        names = [file_name for facility in FACILITIES for file_name, _alt in facility["images"]]
        names += [file_name for file_name, *_ in GALLERY]
        for file_name in names:
            path = cls.images_dir / file_name  # some live in a subfolder (opt/)
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(b"image")

    def seed(self, *args):
        out = StringIO()
        call_command("seed_content", *args, images_dir=str(self.images_dir), stdout=out, stderr=StringIO())
        return out.getvalue()

    def counts(self):
        models = (SiteSettings, Facility, FacilityImage, GalleryImage, Vacancy, Event, FAQ)
        return {model.__name__: model.objects.count() for model in models}

    def test_loads_the_verified_content(self):
        self.seed()
        self.assertEqual(
            self.counts(),
            {
                "SiteSettings": 1, "Facility": 7, "FacilityImage": 22, "GalleryImage": 47,
                "Vacancy": 13, "Event": 101, "FAQ": 12,
            },
        )
        self.assertEqual(self.get("site-settings/").json(), SITE_SETTINGS)
        self.assertEqual(Event.objects.filter(is_key_date=True).count(), 16)
        self.assertEqual(Event.objects.filter(tentative=True).count(), 7)
        self.assertEqual(Event.objects.filter(category="ptm").count(), 3)
        self.assertEqual(sum(Vacancy.objects.values_list("posts", flat=True)), 17)
        self.assertEqual(FAQ.objects.filter(page="admissions").count(), 6)
        self.assertEqual(FAQ.objects.filter(page="why-ib").count(), 6)
        zones = dict(Facility.objects.values_list("slug", "zone"))
        self.assertEqual(
            zones,
            {
                "smart-classrooms": "learn", "library-reading-room": "learn", "robotics-lab": "make",
                "sports-grounds": "move", "swimming-pool": "move", "organic-farm": "grow", "hostels": "live",
            },
        )
        self.assertEqual(
            list(Facility.objects.get(slug="hostels").images.values_list("image", "alt")),
            [
                ("facilities/opt/campus-courtyard-1600.webp", "The school wings and gardens, seen from an upper floor"),
                ("facilities/opt/campus-lawn-1600.webp", "A green lawn and frangipani tree in front of the school wings"),
                ("facilities/hero-1.jpg", "The school lawns and tree-lined walk, seen from an upper floor"),
            ],
        )
        for image in [*FacilityImage.objects.all(), *GalleryImage.objects.all()]:
            self.assertTrue(Path(image.image.path).is_file())

    def test_facilities_match_the_frontend_data(self):
        self.seed()
        data = {item["slug"]: item for item in self.get("facilities/").json()}
        self.assertEqual([item["order"] for item in data.values()], [1, 2, 3, 4, 5, 6, 7])
        pins = {slug: (item["pin_x"], item["pin_y"]) for slug, item in data.items() if item["pin_x"] is not None}
        self.assertEqual(pins, {"smart-classrooms": (53.0, 27.0), "sports-grounds": (62.0, 70.0)})
        self.assertEqual(data["smart-classrooms"]["tagline"], "Academic")
        self.assertEqual(data["swimming-pool"]["features"], ["Swimming in the school pool"])
        self.assertTrue(data["swimming-pool"]["description"].startswith("Swimming in the school pool — part of sport"))
        self.assertEqual(
            [image["image"].rsplit("/", 1)[-1] for image in data["sports-grounds"]["images"]],
            ["drone-grounds-1600.webp", "archery.jpg", "boxing.jpg", "physical-training.jpg", "archery-2.jpg", "boxing-2.jpg"],
        )
        self.assertEqual([len(item["images"]) for item in data.values()], [3, 3, 3, 6, 2, 2, 3])

    def test_gallery_is_seeded_in_order(self):
        self.seed()
        data = self.get("gallery/").json()
        self.assertEqual(len(data), 47)
        self.assertEqual(
            [(item["image"].rsplit("/", 1)[-1], item["category"], item["caption"], item["alt"]) for item in data],
            [(name.rsplit("/", 1)[-1], *rest) for name, *rest in GALLERY],
        )
        self.assertEqual(data[0]["image"], f"http://testserver/media/gallery/{GALLERY[0][0]}")
        sport = sum(1 for _name, category, *_ in GALLERY if category == "sport")
        self.assertEqual(len(self.get("gallery/", category="sport").json()), sport)

    def test_is_idempotent(self):
        first = self.seed()
        counts = self.counts()
        files = sorted(path.name for path in (TEMP_ROOT / "media" / "facilities").iterdir())
        second = self.seed()
        self.assertIn("203 created", first)
        self.assertIn("0 created, 0 updated", second)
        self.assertEqual(self.counts(), counts)
        self.assertEqual(sorted(path.name for path in (TEMP_ROOT / "media" / "facilities").iterdir()), files)
        self.assertIn("0 created, 0 updated", self.seed("--reset"))

    def test_keeps_admin_edits_unless_reset(self):
        self.seed()
        SiteSettings.objects.update(admissions_open=True)
        Vacancy.objects.filter(title="Accountant").update(posts=3)
        self.seed()
        self.assertTrue(SiteSettings.objects.get().admissions_open)
        self.assertEqual(Vacancy.objects.get(title="Accountant").posts, 3)
        self.assertIn("2 updated", self.seed("--reset"))
        self.assertFalse(SiteSettings.objects.get().admissions_open)
        self.assertEqual(Vacancy.objects.get(title="Accountant").posts, 1)

    def test_missing_photograph_is_skipped_not_fatal(self):
        empty = TEMP_ROOT / "no-images"
        empty.mkdir(exist_ok=True)
        with override_settings(MEDIA_ROOT=TEMP_ROOT / "media-empty"):
            call_command("seed_content", images_dir=str(empty), stdout=StringIO(), stderr=StringIO())
        self.assertEqual(Facility.objects.count(), 7)
        self.assertEqual(FacilityImage.objects.count(), 0)
        self.assertEqual(GalleryImage.objects.count(), 0)


class SetupGroupsTests(TestCase):
    def test_creates_both_groups_with_the_right_permissions(self):
        call_command("setup_groups", stdout=StringIO())
        call_command("setup_groups", stdout=StringIO())
        self.assertEqual(Group.objects.count(), 2)

        editors = Group.objects.get(name="Content editors").permissions
        # 9 content models × add/change/delete/view, and publishing website pages
        self.assertEqual(editors.count(), 37)
        self.assertTrue(editors.filter(codename="publish_page").exists())
        self.assertEqual(set(editors.values_list("content_type__app_label", flat=True)), {"cms"})

        office = Group.objects.get(name="Admissions office").permissions
        # 4 submission types × view/change, leads view/add/change, follow-ups view/add
        self.assertEqual(office.count(), 13)
        self.assertEqual(set(office.values_list("content_type__app_label", flat=True)), {"intake"})
        actions = {codename.split("_")[0] for codename in office.values_list("codename", flat=True)}
        self.assertEqual(actions, {"view", "add", "change"})  # never delete
        added = {codename for codename in office.values_list("codename", flat=True) if codename.startswith("add_")}
        self.assertEqual(added, {"add_lead", "add_followup"})


class FacilityFormTests(TestCase):
    """Highlights are typed one per line in the admin and stored as a list."""

    def test_lines_round_trip(self):
        from .admin import FacilityForm

        data = {"name": "Art Room", "slug": "art-room", "zone": "make", "features": "Easels\n\n  Kiln  \n", "order": 1}
        form = FacilityForm(data)
        self.assertTrue(form.is_valid(), form.errors)
        facility = form.save()
        self.assertEqual(facility.features, ["Easels", "Kiln"])
        # Shown back to the editor as lines, not as code
        self.assertEqual(FacilityForm(instance=facility)["features"].value(), "Easels\nKiln")


class PinMapTests(TestCase):
    """The click-to-place map in the Facilities admin."""

    def test_default_pins_match_the_website(self):
        import re
        from pathlib import Path

        from django.conf import settings

        from .pin_map import DEFAULT_PINS

        source = (Path(settings.BASE_DIR).parent / "frontend" / "src" / "data" / "facilities.ts").read_text(encoding="utf-8")
        found = {
            slug: (float(x), float(y))
            for slug, x, y in re.findall(r'slug: "([\w-]+)",.*?pin: \{ x: ([\d.]+), y: ([\d.]+)', source, re.S)
        }
        self.assertEqual(found, {k: (float(x), float(y)) for k, (x, y) in DEFAULT_PINS.items()})

    def test_map_shows_aerial_and_other_pins(self):
        from .pin_map import map_data

        a = Facility.objects.create(slug="smart-classrooms", name="Classrooms", zone="learn")
        Facility.objects.create(slug="art", name="Art", zone="make", pin_x=10, pin_y=20)
        Facility.objects.create(slug="new", name="Unplaced", zone="make")
        data = map_data(a)
        self.assertIn("hero-aerial", data["aerial"]["src"])
        self.assertEqual((data["aerial"]["w"], data["aerial"]["h"]), (1500, 765))
        self.assertEqual(data["default"], {"x": 53, "y": 27})
        self.assertEqual([o["name"] for o in data["others"]], ["Art"])  # one without any pin is left off

    def test_facility_pages_show_the_map(self):
        from django.contrib.auth.models import User

        admin_user = User.objects.create_superuser("pins", "pins@example.com", "x")
        self.client.force_login(admin_user)
        f = Facility.objects.create(slug="art", name="Art", zone="make")
        for url in ("/admin/cms/facility/add/", f"/admin/cms/facility/{f.pk}/change/"):
            response = self.client.get(url)
            self.assertContains(response, 'class="pin-picker"')
            self.assertContains(response, "pin-picker.js")


@override_settings(SECURE_SSL_REDIRECT=False, MEDIA_ROOT=TEMP_ROOT / "media-photo-rule", MEDIA_URL="/media/")
class FacilityPhotoRuleTests(TestCase):
    """A campus space cannot be saved without a photograph: the tour shows it."""

    def setUp(self):
        from django.contrib.auth.models import User

        self.client.force_login(User.objects.create_superuser("photos", "photos@example.com", "x"))

    def post(self, url, images=None, **extra):
        data = {
            "name": "Art Room", "zone": "make", "tagline": "", "description": "", "features": "", "order": 0,
            "pin_x": "", "pin_y": "", "slug": "art-room",
            "images-TOTAL_FORMS": "0", "images-INITIAL_FORMS": "0", "images-MIN_NUM_FORMS": "0", "images-MAX_NUM_FORMS": "1000",
        }
        data.update(images or {})
        data.update(extra)
        return self.client.post(url, data)

    def test_a_new_space_without_a_photograph_is_refused(self):
        response = self.post("/admin/cms/facility/add/")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Add at least one photograph of this space.")
        self.assertFalse(Facility.objects.filter(slug="art-room").exists())

    def test_removing_the_last_photograph_is_refused(self):
        from django.core.files.uploadedfile import SimpleUploadedFile

        f = Facility.objects.create(slug="art-room", name="Art Room", zone="make")
        photo = FacilityImage.objects.create(facility=f, image=SimpleUploadedFile("a.jpg", b"x", content_type="image/jpeg"), alt="Easels")
        response = self.post(f"/admin/cms/facility/{f.pk}/change/", {
                "images-TOTAL_FORMS": "1", "images-INITIAL_FORMS": "1",
                "images-0-id": str(photo.pk), "images-0-facility": str(f.pk), "images-0-alt": "Easels", "images-0-order": "0",
            "images-0-DELETE": "on",
        })
        self.assertContains(response, "Add at least one photograph of this space.")
        self.assertTrue(FacilityImage.objects.filter(pk=photo.pk).exists())


def _jpeg(width, height, name="photo.jpg"):
    from io import BytesIO

    from django.core.files.uploadedfile import SimpleUploadedFile
    from PIL import Image

    buffer = BytesIO()
    Image.new("RGB", (width, height), (40, 90, 60)).save(buffer, "JPEG")
    return SimpleUploadedFile(name, buffer.getvalue(), content_type="image/jpeg")


@override_settings(SECURE_SSL_REDIRECT=False, MEDIA_ROOT=TEMP_ROOT / "media-upload-limit", MEDIA_URL="/media/")
class PhotoUploadLimitTests(TestCase):
    """Facilities and Gallery photographs meet the website's standard: JPEG/PNG/WebP, up to 20 MB, at least
    400 pixels wide, stored as one WebP copy at most 2400 pixels wide."""

    def setUp(self):
        from django.contrib.auth.models import User

        self.client.force_login(User.objects.create_superuser("limits", "limits@example.com", "x"))

    def add_gallery(self, upload):
        return self.client.post("/admin/cms/galleryimage/add/", {
            "image": upload, "caption": "", "alt": "Field", "category": "sport", "order": 0,
        })

    def test_a_large_photograph_is_resized_and_stored_as_webp(self):
        from PIL import Image

        response = self.add_gallery(_jpeg(3000, 2000, "IMG_0001.jpg"))
        self.assertEqual(response.status_code, 302)
        photo = GalleryImage.objects.get()
        self.assertTrue(photo.image.name.endswith(".webp"))
        with Image.open(photo.image.path) as img:
            self.assertEqual((img.format, img.size), ("WEBP", (2400, 1600)))

    def test_a_file_over_20_mb_is_refused(self):
        from unittest import mock

        # A real 21 MB file would slow the suite; the limit is lowered below the size of this one instead
        with mock.patch("cms.media.MAX_UPLOAD_BYTES", 1024):
            response = self.add_gallery(_jpeg(800, 600))
        self.assertContains(response, "Photographs can be up to 20 MB.")
        self.assertFalse(GalleryImage.objects.exists())

    def test_a_file_that_is_not_a_photograph_is_refused(self):
        from django.core.files.uploadedfile import SimpleUploadedFile

        response = self.add_gallery(SimpleUploadedFile("notes.jpg", b"not an image", content_type="image/jpeg"))
        self.assertEqual(response.status_code, 200)
        self.assertFalse(GalleryImage.objects.exists())

    def test_a_tiny_photograph_is_refused(self):
        response = self.add_gallery(_jpeg(200, 150))
        self.assertContains(response, "at least 400 pixels wide")
        self.assertFalse(GalleryImage.objects.exists())

    def test_facility_photographs_follow_the_same_rule(self):
        response = self.client.post("/admin/cms/facility/add/", {
            "name": "Art Room", "zone": "make", "tagline": "", "description": "", "features": "", "order": 0,
            "pin_x": "", "pin_y": "", "slug": "art-room",
            "images-TOTAL_FORMS": "1", "images-INITIAL_FORMS": "0", "images-MIN_NUM_FORMS": "0", "images-MAX_NUM_FORMS": "1000",
            "images-0-image": _jpeg(200, 150), "images-0-alt": "Easels", "images-0-order": "0",
        })
        self.assertContains(response, "at least 400 pixels wide")
        self.assertFalse(Facility.objects.filter(slug="art-room").exists())
