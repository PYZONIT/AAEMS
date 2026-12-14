"""Every editable page of the website, in the order the admin lists them.

Each module defines PAGE (a cms.pages.fields.Page) whose defaults are the wording now on the website.
After changing a schema, run `python manage.py export_content` so the frontend's fallback copy and
TypeScript types (frontend/src/content/) match; a test fails until they do.
"""

from importlib import import_module

MODULES = [
    "site",
    "menu",
    "forms",
    "home",
    "about",
    "why_ib",
    "academics",
    "calendar",
    "admissions",
    "book_a_visit",
    "campus",
    "campus_life",
    "careers",
    "contact",
    "privacy",
    "not_found",
]


def all_pages():
    return [import_module(f"cms.pages.{name}").PAGE for name in MODULES]


def get_page(slug):
    return next((page for page in all_pages() if page.slug == slug), None)
