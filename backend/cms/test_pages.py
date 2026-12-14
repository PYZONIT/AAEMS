"""Website pages: schemas, the public API, the editor's save / publish / discard flow, photographs."""

import json
import shutil
import tempfile
from io import BytesIO, StringIO
from pathlib import Path
from unittest import mock

from django.contrib.auth.models import Group, Permission, User
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import TestCase, override_settings
from django.urls import reverse
from PIL import Image as PILImage

from cms.models import MediaAsset, Page, PageRevision
from cms.pages import all_pages, get_page

TEMP_ROOT = Path(tempfile.mkdtemp(prefix="aaems-pages-tests-"))


def tearDownModule():
    shutil.rmtree(TEMP_ROOT, ignore_errors=True)


def jpeg(width=1800, height=1200, color=(30, 110, 80)):
    buffer = BytesIO()
    PILImage.new("RGB", (width, height), color).save(buffer, "JPEG")
    return SimpleUploadedFile("campus.jpg", buffer.getvalue(), content_type="image/jpeg")


class SchemaTests(TestCase):
    def test_every_page_has_a_unique_slug_and_path(self):
        pages = all_pages()
        self.assertEqual(len({p.slug for p in pages}), len(pages))
        # Site-wide entries (site, menu, forms) preview on an existing page; real pages each have their own address
        real = [p for p in pages if p.group != "Every page"]
        self.assertEqual(len({p.path for p in real}), len(real))

    def test_defaults_are_valid_and_complete(self):
        for page in all_pages():
            with self.subTest(page=page.slug):
                doc, errors = page.clean(page.defaults())
                self.assertEqual(errors, {})
                self.assertEqual(doc, page.defaults())

    def test_missing_values_come_from_the_defaults_and_unknown_keys_are_dropped(self):
        page = get_page("about")
        doc = page.complete({"hero": {"title": "New *headline*", "unknown": 1}, "nonsense": {}})
        self.assertEqual(doc["hero"]["title"], "New *headline*")
        self.assertEqual(doc["hero"]["lead"], page.defaults()["hero"]["lead"])
        self.assertNotIn("unknown", doc["hero"])
        self.assertNotIn("nonsense", doc)

    def test_checks(self):
        page = get_page("about")
        doc = page.defaults()
        doc["hero"]["title"] = ""
        doc["hero"]["lead"] = "x" * 400
        doc["story"]["body"] = "Read [this](javascript:alert(1))."
        doc["hero"]["actions"][0]["href"] = "//evil.example"
        doc["beliefs"]["cards"][0]["icon"] = "not-an-icon"
        doc["hero"]["image"] = {"asset": "no-such-photo"}
        _, errors = page.clean(doc)
        self.assertIn("hero.title", errors)
        self.assertIn("hero.lead", errors)
        self.assertIn("story.body", errors)
        self.assertIn("hero.actions.0.href", errors)
        self.assertIn("beliefs.cards.0.icon", errors)
        self.assertIn("hero.image", errors)

    def test_edited_elsewhere_links_lead_to_a_real_field(self):
        # "Also in this section, edited in another place": each button must land on a field that exists
        from cms.models import SiteSettings

        SiteSettings.objects.get_or_create(pk=1)
        found = 0
        for page in all_pages():
            for section in page.sections:
                for item in section.elsewhere:
                    found += 1
                    with self.subTest(page=page.slug, section=section.key, text=item.text):
                        described = item.describe()
                        self.assertTrue(described["href"].startswith("/admin/"))
                        if item.page:
                            target = get_page(item.page)
                            section_key, field_key = item.field.split(".")
                            target_section = next(s for s in target.sections if s.key == section_key)
                            self.assertIn(field_key, target_section.fields)
        self.assertGreaterEqual(found, 30)

    def test_google_calendar_id_accepts_the_id_or_a_pasted_link(self):
        page = get_page("calendar")
        calendar_id = "abc123@group.calendar.google.com"
        for pasted in (
            calendar_id,
            "https://calendar.google.com/calendar/embed?src=abc123%40group.calendar.google.com&ctz=Asia%2FKolkata",
            "https://calendar.google.com/calendar/u/0/r?cid=abc123%40group.calendar.google.com",
            "webcal://calendar.google.com/calendar/ical/abc123%40group.calendar.google.com/public/basic.ics",
        ):
            with self.subTest(pasted=pasted):
                doc = page.defaults()
                doc["key_dates"]["calendar_id"] = pasted
                cleaned, errors = page.clean(doc)
                self.assertEqual(errors, {})
                self.assertEqual(cleaned["key_dates"]["calendar_id"], calendar_id)
        doc = page.defaults()
        doc["key_dates"]["calendar_id"] = "the school calendar"
        _, errors = page.clean(doc)
        self.assertIn("key_dates.calendar_id", errors)

    def test_frontend_files_are_up_to_date(self):
        # If this fails, run: python manage.py export_content
        call_command("export_content", check=True, stdout=StringIO())


@override_settings(SECURE_SSL_REDIRECT=False, MEDIA_ROOT=TEMP_ROOT / "media", MEDIA_URL="/media/", CMS_SHARED_SECRET="s3cret",
                   FRONTEND_URL="https://site.test", FRONTEND_REVALIDATE_URL="")
class PagesTestCase(TestCase):
    def setUp(self):
        cache.clear()
        self.admin = User.objects.create_superuser("head", "head@example.com", "pw", first_name="Amina", last_name="Shaikh")
        self.client.force_login(self.admin)

    def content(self, slug="about", **headers):
        return self.client.get(f"/api/v1/pages/{slug}/", **headers)

    def post(self, name, slug="about", body=None):
        return self.client.post(reverse(f"admin:cms_page_{name}", args=[slug]), json.dumps(body or {}), content_type="application/json")

    def editor_data(self, slug="about"):
        response = self.client.get(reverse("admin:cms_page_change", args=[slug]))
        self.assertEqual(response.status_code, 200)
        return response.context["editor_data"]


class ApiTests(PagesTestCase):
    def test_serves_defaults_before_any_edit(self):
        response = self.content()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), get_page("about").defaults())
        self.assertEqual(self.content("no-such-page").status_code, 404)

    def test_drafts_only_reach_the_website_server(self):
        doc = get_page("about").defaults()
        doc["hero"]["title"] = "Draft headline"
        Page.objects.create(slug="about", draft=doc)
        self.assertEqual(self.content()["Content-Type"], "application/json")
        self.assertNotEqual(self.content().json()["hero"]["title"], "Draft headline")
        self.assertEqual(self.client.get("/api/v1/pages/about/?draft=1").status_code, 403)
        self.assertEqual(self.client.get("/api/v1/pages/about/?draft=1", HTTP_X_CMS_SECRET="wrong").status_code, 403)
        drafted = self.client.get("/api/v1/pages/about/?draft=1", HTTP_X_CMS_SECRET="s3cret")
        self.assertEqual(drafted.json()["hero"]["title"], "Draft headline")

    def test_preview_links(self):
        response = self.client.get(reverse("admin:cms_page_preview", args=["about"]))
        self.assertEqual(response.status_code, 302)
        self.assertTrue(response["Location"].startswith("https://site.test/api/preview?token="))
        token = response["Location"].split("token=")[1]
        verify = self.client.get("/api/v1/preview/verify/", {"token": token}, HTTP_X_CMS_SECRET="s3cret")
        self.assertEqual(verify.json(), {"slug": "about", "path": "/about"})
        self.assertEqual(self.client.get("/api/v1/preview/verify/", {"token": token}).status_code, 403)
        self.assertEqual(self.client.get("/api/v1/preview/verify/", {"token": token + "x"}, HTTP_X_CMS_SECRET="s3cret").status_code, 400)


class EditorFlowTests(PagesTestCase):
    def test_pages_list_and_search(self):
        response = self.client.get(reverse("admin:cms_page_changelist"))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "About AAEMS")
        self.assertContains(response, "Site-wide details")
        found = self.client.get(reverse("admin:cms_page_changelist"), {"q": "increase me in knowledge"})
        # The verse is quoted on About (the story) and on Academics (the learner profile)
        urls = [r["url"] for r in found.context["results"]]
        self.assertEqual(found.context["result_count"], 2)
        self.assertTrue(any("about" in u and "#f=story.quote" in u for u in urls), urls)

    def test_save_draft_then_publish(self):
        data = self.editor_data()
        doc = data["doc"]
        doc["hero"]["title"] = "Our Story *Today.*"
        saved = self.post("save", body={"doc": doc, "version": data["state"]["version"]})
        self.assertEqual(saved.status_code, 200)
        self.assertTrue(saved.json()["state"]["hasDraft"])
        self.assertEqual(saved.json()["state"]["draftSavedBy"], "Amina Shaikh")
        # Visitors still see the published wording
        self.assertNotEqual(self.content().json()["hero"]["title"], "Our Story *Today.*")

        with mock.patch("cms.revalidate.send", return_value=True) as send:
            published = self.post("publish", body={"version": saved.json()["state"]["version"], "note": "New headline"})
        self.assertEqual(published.status_code, 200, published.content)
        self.assertTrue(published.json()["live"])
        send.assert_called_once_with(["page:about"])
        self.assertEqual(self.content().json()["hero"]["title"], "Our Story *Today.*")
        page = Page.objects.get(slug="about")
        self.assertIsNone(page.draft)
        revision = PageRevision.objects.get()
        self.assertEqual((revision.note, revision.created_by), ("New headline", self.admin))

    def test_saving_the_published_wording_clears_the_draft(self):
        data = self.editor_data()
        saved = self.post("save", body={"doc": data["doc"], "version": data["state"]["version"]})
        self.assertFalse(saved.json()["state"]["hasDraft"])

    def test_two_editors_cannot_overwrite_each_other(self):
        data = self.editor_data()
        first = self.post("save", body={"doc": data["doc"], "version": data["state"]["version"]})
        self.assertEqual(first.status_code, 200)
        stale = self.post("save", body={"doc": data["doc"], "version": data["state"]["version"]})
        self.assertEqual(stale.status_code, 409)
        self.assertIn("Amina Shaikh", stale.json()["message"])

    def test_problems_block_publishing_but_not_saving(self):
        data = self.editor_data()
        doc = data["doc"]
        doc["hero"]["title"] = ""
        saved = self.post("save", body={"doc": doc, "version": data["state"]["version"]})
        self.assertEqual(saved.status_code, 200)
        self.assertIn("hero.title", saved.json()["errors"])
        refused = self.post("publish", body={"version": saved.json()["state"]["version"]})
        self.assertEqual(refused.status_code, 400)
        self.assertIn("hero.title", refused.json()["errors"])
        self.assertEqual(self.content().json()["hero"]["title"], get_page("about").defaults()["hero"]["title"])

    def test_discard(self):
        data = self.editor_data()
        data["doc"]["hero"]["lead"] = "Something else"
        saved = self.post("save", body={"doc": data["doc"], "version": data["state"]["version"]})
        discarded = self.post("discard", body={"version": saved.json()["state"]["version"]})
        self.assertEqual(discarded.status_code, 200)
        self.assertEqual(discarded.json()["doc"]["hero"]["lead"], get_page("about").defaults()["hero"]["lead"])
        self.assertIsNone(Page.objects.get(slug="about").draft)

    def test_history_and_loading_an_earlier_version(self):
        version = self.editor_data()["state"]["version"]
        for title in ("First *one*", "Second *one*"):
            doc = self.editor_data()["doc"]
            doc["hero"]["title"] = title
            version = self.post("save", body={"doc": doc, "version": version}).json()["state"]["version"]
            version = self.post("publish", body={"version": version}).json()["state"]["version"]
        revisions = self.client.get(reverse("admin:cms_page_revisions", args=["about"])).json()["revisions"]
        self.assertEqual(len(revisions), 2)
        self.assertTrue(revisions[0]["current"])
        older = self.client.get(reverse("admin:cms_page_revision", args=["about", revisions[1]["id"]])).json()
        self.assertEqual(older["doc"]["hero"]["title"], "First *one*")

    def test_publishing_needs_its_own_permission(self):
        editor = User.objects.create_user("editor", password="pw", is_staff=True)
        editor.user_permissions.add(*Permission.objects.filter(codename__in=["view_page", "change_page"]))
        self.client.force_login(editor)
        data = self.editor_data()
        self.assertFalse(data["perms"]["publish"])
        data["doc"]["hero"]["lead"] = "Edited by an editor"
        saved = self.post("save", body={"doc": data["doc"], "version": data["state"]["version"]})
        self.assertEqual(saved.status_code, 200)
        refused = self.post("publish", body={"version": saved.json()["state"]["version"]})
        self.assertEqual(refused.status_code, 403)

    def test_viewers_cannot_save(self):
        viewer = User.objects.create_user("viewer", password="pw", is_staff=True)
        viewer.user_permissions.add(Permission.objects.get(codename="view_page"))
        self.client.force_login(viewer)
        data = self.editor_data()
        self.assertFalse(data["perms"]["change"])
        self.assertEqual(self.post("save", body={"doc": data["doc"], "version": 0}).status_code, 403)

    def test_content_editors_group_can_publish(self):
        call_command("setup_groups", stdout=StringIO())
        member = User.objects.create_user("member", password="pw", is_staff=True)
        member.groups.add(Group.objects.get(name="Content editors"))
        self.assertTrue(member.has_perm("cms.publish_page"))


class PhotoTests(PagesTestCase):
    def test_upload_makes_webp_copies_and_pages_can_use_it(self):
        response = self.client.post(reverse("admin:cms_page_photos"), {"file": jpeg(), "alt": "Students in the library"})
        self.assertEqual(response.status_code, 200, response.content)
        asset = MediaAsset.objects.get()
        self.assertEqual(asset.widths, [400, 640, 1024, 1600, 1800])
        self.assertEqual((asset.width, asset.height), (1800, 1200))
        for w in asset.widths:
            self.assertTrue((TEMP_ROOT / "media" / asset.file_name(w)).is_file())

        data = self.editor_data()
        data["doc"]["hero"]["image"] = {"upload": asset.id, "alt": "", "position": "30% 40%"}
        version = self.post("save", body={"doc": data["doc"], "version": data["state"]["version"]}).json()["state"]["version"]
        self.post("publish", body={"version": version})
        image = self.content().json()["hero"]["image"]
        self.assertEqual(image["alt"], "Students in the library")  # the upload's own description
        self.assertEqual(image["position"], "30% 40%")
        self.assertEqual(image["urls"]["640"], f"/media/{asset.file_name(640)}")
        self.assertEqual((image["w"], image["h"]), (1800, 1200))

        # Deleting the upload puts the page back to its original photograph, and removes the files
        asset.delete()
        self.assertFalse((TEMP_ROOT / "media" / asset.file_name(640)).exists())
        self.assertEqual(self.content().json()["hero"]["image"]["asset"], "main-building")

    def test_rejects_what_is_not_a_photograph(self):
        bad = SimpleUploadedFile("notes.jpg", b"not an image", content_type="image/jpeg")
        response = self.client.post(reverse("admin:cms_page_photos"), {"file": bad})
        self.assertEqual(response.status_code, 400)
        self.assertIn("could not be read", response.json()["message"])
        small = self.client.post(reverse("admin:cms_page_photos"), {"file": jpeg(200, 150)})
        self.assertEqual(small.status_code, 400)
        self.assertFalse(MediaAsset.objects.exists())

    def test_describing_an_upload(self):
        asset_id = self.client.post(reverse("admin:cms_page_photos"), {"file": jpeg()}).json()["photo"]["upload"]
        response = self.client.post(reverse("admin:cms_page_photo", args=[asset_id]), json.dumps({"alt": "  The <b>pool</b> "}), content_type="application/json")
        self.assertEqual(response.json()["photo"]["alt"], "The pool")


class SharePictureTests(PagesTestCase):
    """Search engines & sharing → Picture when the link is shared: optional, served as a 1200 × 630 JPEG."""

    def test_empty_by_default_and_valid(self):
        seo = get_page("about").defaults()["seo"]
        self.assertNotIn("asset", seo["image"])
        doc, errors = get_page("about").clean(get_page("about").defaults())
        self.assertFalse(errors)
        self.client.logout()
        self.assertEqual(self.client.get("/api/v1/pages/about/share.jpg").status_code, 404)

    def test_chosen_photograph_becomes_a_wide_jpeg(self):
        schema = get_page("about")
        doc = schema.defaults()
        doc["seo"]["image"] = {"asset": "flag-walk", "alt": "", "position": "50% 80%"}
        doc, errors = schema.clean(doc)
        self.assertFalse(errors)
        Page.objects.create(slug="about", published=doc)
        response = self.client.get("/api/v1/pages/about/share.jpg")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "image/jpeg")
        with PILImage.open(BytesIO(b"".join(response.streaming_content))) as img:
            self.assertEqual((img.format, img.size), ("JPEG", (1200, 630)))

    def test_required_photographs_still_required(self):
        schema = get_page("about")
        doc = schema.defaults()
        doc["hero"]["image"] = {"alt": "", "position": "50% 50%"}
        _, errors = schema.clean(doc)
        self.assertIn("hero.image", errors)
