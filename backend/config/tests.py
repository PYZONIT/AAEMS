"""The themed admin: dashboard, sidebar and login render, and only show what each role may see."""

from datetime import timedelta
from io import BytesIO

import openpyxl
from django.contrib.auth.models import Group, User
from django.core.management import call_command
from django.test import TestCase, override_settings
from django.utils import timezone

from cms.models import Event, Facility, SiteSettings
from config.admin_site import _nice_ceiling
from intake.models import ContactMessage, Enquiry


@override_settings(SECURE_SSL_REDIRECT=False)
class AdminThemeTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("setup_groups", verbosity=0)
        cls.admin = User.objects.create_superuser("boss", "boss@example.com", "pw-for-tests-123")
        cls.editor = User.objects.create_user("editor", password="pw-for-tests-123", is_staff=True)
        cls.editor.groups.add(Group.objects.get(name="Content editors"))
        cls.office = User.objects.create_user("office", password="pw-for-tests-123", is_staff=True)
        cls.office.groups.add(Group.objects.get(name="Admissions office"))
        SiteSettings.objects.create(admissions_open=True, admissions_notice="Admissions for 2027 are open.")
        Event.objects.create(title="Sports Day", start_date=timezone.localdate() + timedelta(days=3), category="event")
        Enquiry.objects.create(name="Asha Parent", email="a@example.com", topic="Admissions")
        Enquiry.objects.create(name="Old One", email="o@example.com", status="closed")
        ContactMessage.objects.create(first_name="Ravi", last_name="K", email="r@example.com", enquiry_type="General", message="Hi")

    def dashboard(self, user):
        self.client.force_login(user)
        response = self.client.get("/admin/")
        self.assertEqual(response.status_code, 200)
        return response

    def test_login_page_is_themed(self):
        response = self.client.get("/admin/login/")
        self.assertContains(response, "Sign in to the website admin")
        self.assertContains(response, "aaems/admin/admin.css")

    def test_superuser_sees_everything(self):
        response = self.dashboard(self.admin)
        data = response.context["dashboard"]
        # Families are worked from Leads; only job applications are a reply-to list
        self.assertEqual(data["total_new"], 0)
        self.assertEqual([t["label"] for t in data["tiles"]], ["New leads", "Follow-ups", "Campus visits", "Job applications"])
        self.assertEqual(data["inbox"], [])
        self.assertContains(response, "New job applications")
        self.assertEqual(data["chart"]["total"], 3)  # the chart still counts every website form
        self.assertTrue(data["admissions"]["open"])
        self.assertContains(response, "Sports Day")
        self.assertContains(response, "Admissions open")
        # Sidebar: every group; the family forms are not listed (they live under Leads)
        self.assertContains(response, 'class="aa-nav__heading">Access<')
        self.assertContains(response, 'class="aa-nav__heading">Careers<')
        self.assertNotContains(response, ">Enquiries<")
        self.assertNotContains(response, ">Contact messages<")
        self.assertNotContains(response, 'title="1 new"')

    def test_family_form_pages_count_as_leads_in_the_sidebar(self):
        self.client.force_login(self.office)
        enquiry = Enquiry.objects.get(name="Asha Parent")
        response = self.client.get(f"/admin/intake/enquiry/{enquiry.pk}/change/")
        self.assertEqual(response.status_code, 200)
        nav = {i["label"]: i["active"] for g in response.context["aaems_nav"]["groups"] for i in g["items"]}
        self.assertTrue(nav["Leads"])
        self.assertNotIn("Enquiries", nav)

    def test_content_editor_sees_content_but_no_submissions(self):
        response = self.dashboard(self.editor)
        data = response.context["dashboard"]
        self.assertEqual(data["tiles"], [])
        self.assertNotIn("chart", data)
        self.assertNotContains(response, "Asha Parent")
        self.assertNotContains(response, "Enquiries")
        self.assertNotContains(response, 'class="aa-nav__heading">Access<')
        self.assertContains(response, "Upload a photo")
        self.assertContains(response, "Sports Day")

    def test_admissions_office_sees_submissions_but_no_content_tools(self):
        response = self.dashboard(self.office)
        data = response.context["dashboard"]
        self.assertEqual(data["total_new"], 0)
        self.assertEqual(data["follow_ups_due"], 0)
        self.assertEqual(data["actions"], [])
        self.assertEqual(data["content"], [])
        self.assertNotIn("admissions", data)
        self.assertNotContains(response, "Coming up")
        self.assertNotContains(response, "Site settings")
        self.assertContains(response, "Lead pipeline")

    def test_inner_pages_render_in_the_shell(self):
        self.client.force_login(self.admin)
        for url in ["/admin/intake/enquiry/", "/admin/cms/event/", "/admin/cms/galleryimage/add/", "/admin/auth/user/"]:
            response = self.client.get(url)
            self.assertEqual(response.status_code, 200, url)
            self.assertContains(response, 'class="aa-sidebar"')
        response = self.client.get("/admin/intake/enquiry/")
        self.assertContains(response, 'aria-current="page"')  # the open section is marked in the sidebar

    def test_axis_maximum_is_even(self):
        for peak, top in [(0, 4), (3, 4), (5, 6), (9, 10), (11, 20), (99, 100), (101, 200)]:
            self.assertEqual(_nice_ceiling(peak), top)
            self.assertEqual(top % 2, 0)

    def test_tiles_show_a_trend_and_weekly_change(self):
        from intake.models import Lead

        Lead.objects.create(name="Asha Parent", phone="9822000001")
        Lead.objects.create(name="Ravi K", email="r@example.com")
        tile = self.dashboard(self.admin).context["dashboard"]["tiles"][0]
        self.assertEqual((tile["label"], tile["value"], tile["unit"]), ("New leads", 2, "not contacted yet"))
        self.assertEqual(tile["week"], 2)  # both leads came in today
        self.assertEqual(tile["change"], {"dir": "up", "text": "2 more than last week"})
        self.assertEqual(len(tile["spark"]["line"].split()), 14)

    def test_search_finds_only_what_the_user_may_view(self):
        self.client.force_login(self.admin)
        response = self.client.get("/admin/search/", {"q": "asha"})
        self.assertEqual([g["name"] for g in response.context["groups"]], ["Enquiries"])
        self.assertContains(response, "/admin/intake/enquiry/?q=asha", count=0)  # under 6 results: no "See all" link
        self.client.force_login(self.editor)
        response = self.client.get("/admin/search/", {"q": "asha"})
        self.assertEqual(response.context["groups"], [])
        self.assertNotContains(response, "Asha Parent")
        self.client.logout()
        self.assertEqual(self.client.get("/admin/search/", {"q": "asha"}).status_code, 302)  # sign-in required

    def test_lists_show_status_pills_and_plain_titles(self):
        self.client.force_login(self.admin)
        response = self.client.get("/admin/intake/enquiry/")
        self.assertContains(response, '<span class="aa-pill aa-pill--new">New</span>', html=True)
        self.assertContains(response, '<span class="aa-pill aa-pill--closed">Closed</span>', html=True)
        self.assertContains(response, "<h1>Enquiries</h1>", html=True)
        self.assertContains(response, "2 in total")
        self.assertEqual(self.client.get("/admin/intake/enquiry/", {"o": "6"}).status_code, 200)  # sort by status


FORMULA = "=cmd|' /C calc'!A0"  # what an attacker might type into a form, hoping a spreadsheet runs it


@override_settings(SECURE_SSL_REDIRECT=False)
class ReportTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("setup_groups", verbosity=0)
        cls.admin = User.objects.create_superuser("boss", "boss@example.com", "pw-for-tests-123")
        cls.editor = User.objects.create_user("editor", password="pw-for-tests-123", is_staff=True)
        cls.editor.groups.add(Group.objects.get(name="Content editors"))
        cls.office = User.objects.create_user("office", password="pw-for-tests-123", is_staff=True)
        cls.office.groups.add(Group.objects.get(name="Admissions office"))
        for name, topic, status in [
            ("Asha", "Admissions", "new"),
            ("Bilal", "Admissions", "new"),
            ("Chetan", "Fees", "new"),
            (FORMULA, "", "closed"),
        ]:
            Enquiry.objects.create(name=name, email="p@example.com", topic=topic, status=status)
        old = Enquiry.objects.create(name="Last year", email="o@example.com", status="closed")
        Enquiry.objects.filter(pk=old.pk).update(created_at=timezone.now() - timedelta(days=400))
        Facility.objects.create(slug="lab", name="Science lab", zone="learn", features=["Benches", "Fume hood"])

    def report(self, user, **params):
        self.client.force_login(user)
        response = self.client.get("/admin/reports/", params)
        self.assertEqual(response.status_code, 200)
        return response

    def sheet(self, response):
        self.assertEqual(response.status_code, 200)
        workbook = openpyxl.load_workbook(BytesIO(response.content))
        return workbook, workbook.worksheets[0]

    def test_counts_per_status_and_breakdowns(self):
        context = self.report(self.admin).context
        enquiries = context["types"][0]
        # Several "new" enquiries at different times must not be split by the model's default ordering
        self.assertEqual((enquiries["received"], enquiries["new"], enquiries["closed"]), (4, 3, 1))
        self.assertEqual(context["totals"]["received"], 4)
        self.assertEqual(context["reply_rate"], 25)
        topics = next(b for b in context["breakdowns"] if b["title"] == "Enquiries · by topic")["items"]
        self.assertEqual(topics[0], {"label": "Admissions", "count": 2, "share": 50})
        self.assertIn("Not given", [item["label"] for item in topics])

    def test_periods(self):
        self.assertEqual(self.report(self.admin, period="all").context["totals"]["received"], 5)
        context = self.report(self.admin, period="custom", **{"from": "2020-01-01", "to": "2020-01-31"}).context
        self.assertEqual((context["period_key"], context["totals"]["received"]), ("custom", 0))
        swapped = self.report(self.admin, period="custom", **{"from": "2020-02-01", "to": "2020-01-01"}).context
        self.assertLess(swapped["start"], swapped["end"])
        for bad in ({"from": "nonsense", "to": "2020-01-01"}, {"from": "2026-02-30", "to": "2026-03-01"}):
            self.assertEqual(self.report(self.admin, period="custom", **bad).context["period_key"], "30d")
        self.assertEqual(self.report(self.admin, period="year").context["chart"]["unit"], "month")

    def test_roles_see_and_download_only_their_data(self):
        editor = self.report(self.editor)
        self.assertEqual(editor.context["types"], [])
        self.assertNotContains(editor, "Asha")
        self.assertContains(editor, "Calendar dates")
        self.assertEqual(self.client.get("/admin/reports/download/enquiries/xlsx/").status_code, 403)
        self.assertEqual(self.client.get("/admin/reports/download/everything/xlsx/").status_code, 403)
        self.assertEqual(self.client.get("/admin/reports/download/events/csv/").status_code, 200)

        office = self.report(self.office)
        self.assertEqual(office.context["content"], [])
        self.assertEqual(self.client.get("/admin/reports/download/events/csv/").status_code, 403)
        self.assertEqual(self.client.get("/admin/reports/download/enquiries/csv/").status_code, 200)
        self.assertEqual(self.client.get("/admin/reports/download/nothing/csv/").status_code, 404)
        self.assertEqual(self.client.get("/admin/reports/download/enquiries/pdf/").status_code, 404)

        self.client.logout()
        self.assertEqual(self.client.get("/admin/reports/").status_code, 302)
        self.assertEqual(self.client.get("/admin/reports/download/enquiries/csv/").status_code, 302)

    def test_excel_download_is_readable_and_safe(self):
        self.client.force_login(self.office)
        response = self.client.get("/admin/reports/download/enquiries/xlsx/", {"period": "all"})
        self.assertEqual(response["Content-Type"], "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
        self.assertIn("attachment;", response["Content-Disposition"])
        _workbook, sheet = self.sheet(response)
        headers = [c.value for c in sheet[1]]
        self.assertEqual(headers[:3], ["ID", "Received", "Name"])
        self.assertEqual(headers[-4:], ["Status", "Internal notes", "Last updated", "Lead"])
        self.assertEqual(sheet.max_row, 6)  # header + 5 enquiries
        cells = [c for row in sheet.iter_rows(min_row=2) for c in row]
        self.assertEqual([c for c in cells if c.data_type == "f"], [])  # nothing became a formula
        self.assertIn(FORMULA, [c.value for c in cells])
        self.assertIn("Closed", [c.value for c in cells])  # choice labels, not codes

    def test_full_report_and_content_downloads(self):
        self.client.force_login(self.admin)
        workbook, summary = self.sheet(self.client.get("/admin/reports/download/everything/xlsx/"))
        self.assertEqual(
            workbook.sheetnames,
            ["Summary", "Enquiries", "Visit requests", "Contact messages", "Job applications",
             "Leads", "Follow-ups", "Follow-ups by staff"],
        )
        rows = [r for r in summary.iter_rows(values_only=True) if r[0] in ("Enquiries", "Total")]
        self.assertEqual(rows, [("Enquiries", 4, 3, 0, 1), ("Total", 4, 3, 0, 1)])

        _workbook, sheet = self.sheet(self.client.get("/admin/reports/download/facilities/xlsx/"))
        self.assertIn("Benches; Fume hood", [c.value for c in sheet[2]])
        body = self.client.get("/admin/reports/download/enquiries/csv/").content.decode("utf-8-sig")
        self.assertIn("'=cmd", body)

    def test_excel_action_on_lists_and_sidebar_link(self):
        self.client.force_login(self.office)
        enquiry = Enquiry.objects.get(name="Asha")
        response = self.client.post(
            "/admin/intake/enquiry/", {"action": "export_xlsx", "_selected_action": [enquiry.pk]}
        )
        _workbook, sheet = self.sheet(response)
        self.assertEqual(sheet.max_row, 2)
        self.assertContains(self.client.get("/admin/"), "Reports</span>")
