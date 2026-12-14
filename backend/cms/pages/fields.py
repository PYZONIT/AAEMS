"""The building blocks of an editable page.

A page (cms.pages.<name>.PAGE) is a list of sections in the order they appear on the website; a section is
a set of named fields. Each field knows:

- its label and help text, which the editor shows beside it;
- its default: the verified wording now on the website, so a page that has never been edited is complete;
- how to clean a value an editor sends (clean), reporting problems by path, e.g. "story.title";
- how to describe itself to the editor (describe) and to the frontend's TypeScript types (ts_type).

Stored documents are plain JSON: {section_key: {field_key: value}}. Anything missing from a stored document
is filled from the defaults, so adding a field to a page needs no data migration.

Text fields accept a small, safe markup, rendered by the frontend's <Inline> and <Paragraphs>:
    *words*          the gold italic accent used in headings
    **words**        bold
    [label](/path)   a link (site paths, #anchors, https://, mailto: and tel: only)
    [*]              the IB candidacy asterisk, linking to the IB statement in the footer
"""

import re

LINK_SCHEMES = ("/", "#", "https://", "http://", "mailto:", "tel:")
POSITION_RE = re.compile(r"^\d{1,3}(\.\d+)?% \d{1,3}(\.\d+)?%$")
LINK_IN_TEXT_RE = re.compile(r"\[([^\]\n]+)\]\(([^)\s]+)\)")


class Errors(dict):
    """Problems found while cleaning, keyed by dotted path."""

    def add(self, path, message):
        self.setdefault(path, message)


def valid_href(href):
    return isinstance(href, str) and href.startswith(LINK_SCHEMES) and not href.startswith("//")


def check_markup(text, path, errors):
    for match in LINK_IN_TEXT_RE.finditer(text):
        if not valid_href(match.group(2)):
            errors.add(path, f"The link “{match.group(1)}” must start with /, #, https://, mailto: or tel:.")
            return


class Field:
    type = ""

    def __init__(self, label, default=None, help="", required=False):
        self.label = label
        self.default = default
        self.help = help
        self.required = required

    def default_value(self):
        return _copy(self.default)

    def describe(self):
        data = {"type": self.type, "label": self.label, "default": self.default_value()}
        if self.help:
            data["help"] = self.help
        if self.required:
            data["required"] = True
        return data

    def clean(self, value, path, errors):
        raise NotImplementedError

    def ts_type(self):
        raise NotImplementedError

    def collect_uploads(self, value, found):
        """Add the ids of uploaded photographs used by this value to `found`."""

    def resolve(self, value, uploads):
        """The value as the public API returns it (photographs gain their file details)."""
        return value


class Text(Field):
    """A line of text (or, with multiline, a short paragraph). Accepts the markup described above."""

    type = "text"

    def __init__(self, label, default="", help="", required=False, max_length=200, multiline=False, markup=True, placeholder=""):
        super().__init__(label, default, help, required)
        self.max_length = max_length
        self.multiline = multiline
        self.markup = markup
        self.placeholder = placeholder

    def describe(self):
        data = super().describe()
        data.update(maxLength=self.max_length, multiline=self.multiline, markup=self.markup)
        if self.placeholder:
            data["placeholder"] = self.placeholder
        return data

    def clean(self, value, path, errors):
        if value is None:
            value = ""
        if not isinstance(value, str):
            errors.add(path, "Enter text.")
            return self.default_value()
        value = value.replace("\r\n", "\n").strip()
        if not self.multiline:
            value = " ".join(value.split())
        if self.required and not value:
            errors.add(path, f"{self.label} cannot be empty.")
        if len(value) > self.max_length:
            errors.add(path, f"Keep this to {self.max_length} characters (now {len(value)}).")
        if self.markup:
            check_markup(value, path, errors)
        return value

    def ts_type(self):
        return "string"


class Paragraphs(Text):
    """One or more paragraphs, separated by an empty line."""

    type = "paragraphs"

    def __init__(self, label, default="", help="", required=False, max_length=4000):
        super().__init__(label, default, help, required, max_length=max_length, multiline=True)

    def clean(self, value, path, errors):
        value = super().clean(value, path, errors)
        # At most one empty line between paragraphs
        return re.sub(r"\n{3,}", "\n\n", value)


class Url(Field):
    """A web address or site path on its own (for buttons, maps and the like)."""

    type = "url"

    def __init__(self, label, default="", help="", required=False):
        super().__init__(label, default, help, required)

    def clean(self, value, path, errors):
        value = (value or "").strip() if isinstance(value, str) else ""
        if not value:
            if self.required:
                errors.add(path, f"{self.label} cannot be empty.")
            return value
        if not valid_href(value):
            errors.add(path, "Start with / for a page on this site, or https://, mailto: or tel:.")
        if len(value) > 500:
            errors.add(path, "This address is too long.")
        return value

    def ts_type(self):
        return "string"


class Link(Field):
    """A button or link: the words shown and where it goes."""

    type = "link"

    def __init__(self, label, default=None, help="", required=True):
        super().__init__(label, default or {"label": "", "href": ""}, help, required)

    def clean(self, value, path, errors):
        if not isinstance(value, dict):
            value = {}
        label = " ".join(str(value.get("label") or "").split())
        href = str(value.get("href") or "").strip()
        if self.required or label or href:
            if not label:
                errors.add(f"{path}.label", "Enter the words shown on the button.")
            if not href:
                errors.add(f"{path}.href", "Enter where the button goes.")
            elif not valid_href(href):
                errors.add(f"{path}.href", "Start with / for a page on this site, # for a part of this page, or https://.")
        if len(label) > 60:
            errors.add(f"{path}.label", "Keep button words under 60 characters.")
        return {"label": label, "href": href}

    def ts_type(self):
        return "Link"


class Toggle(Field):
    type = "toggle"

    def __init__(self, label, default=True, help=""):
        super().__init__(label, default, help)

    def clean(self, value, path, errors):
        return bool(value)

    def ts_type(self):
        return "boolean"


class Choice(Field):
    type = "choice"

    def __init__(self, label, choices, default=None, help=""):
        self.choices = list(choices)
        super().__init__(label, default if default is not None else self.choices[0][0], help)

    def describe(self):
        data = super().describe()
        data["choices"] = [{"value": v, "label": l} for v, l in self.choices]
        return data

    def clean(self, value, path, errors):
        values = [v for v, _ in self.choices]
        if value not in values:
            errors.add(path, "Choose one of the options.")
            return self.default_value()
        return value

    def ts_type(self):
        return " | ".join(f'"{v}"' for v, _ in self.choices)


class Lines(Field):
    """A short list of lines: bullet points, chips, features."""

    type = "lines"

    def __init__(self, label, default=(), help="", max_items=20, max_length=200, min_items=0):
        super().__init__(label, list(default), help)
        self.max_items = max_items
        self.max_length = max_length
        self.min_items = min_items

    def describe(self):
        data = super().describe()
        data.update(maxItems=self.max_items, maxLength=self.max_length, minItems=self.min_items)
        return data

    def clean(self, value, path, errors):
        if not isinstance(value, list):
            errors.add(path, "Enter a list of lines.")
            return self.default_value()
        lines = []
        for i, line in enumerate(value):
            text = " ".join(str(line or "").split())
            if not text:
                continue
            if len(text) > self.max_length:
                errors.add(f"{path}.{i}", f"Keep each line to {self.max_length} characters.")
            check_markup(text, f"{path}.{i}", errors)
            lines.append(text)
        if len(lines) > self.max_items:
            errors.add(path, f"Use at most {self.max_items} lines.")
        if len(lines) < self.min_items:
            errors.add(path, f"Add at least {self.min_items} line{'s' if self.min_items != 1 else ''}.")
        return lines

    def ts_type(self):
        return "string[]"


class Image(Field):
    """A photograph: one from the site's library or one an editor uploaded, with its description and focus.

    Stored as {"asset": "<library key>"} or {"upload": <MediaAsset id>}, plus "alt" and "position" (the point
    that stays in view when the frame crops the photograph, e.g. "50% 30%").
    """

    type = "image"

    def __init__(self, label, default=None, help="", decorative=False, shape="landscape", optional=False, empty_text=""):
        super().__init__(label, default, help, required=not optional)
        self.decorative = decorative
        self.shape = shape  # a hint for the editor: landscape, portrait, square or wide
        # optional: editors may leave it empty (the value then has no asset or upload); empty_text says what happens then
        self.optional = optional
        self.empty_text = empty_text

    def default_value(self):
        value = {"alt": "", "position": "50% 50%"}
        value.update(_copy(self.default or {}))
        return value

    def describe(self):
        data = super().describe()
        data.update(decorative=self.decorative, shape=self.shape, optional=self.optional, emptyText=self.empty_text)
        return data

    def clean(self, value, path, errors):
        from .library import photo_library

        if not isinstance(value, dict):
            errors.add(path, "Choose a photograph.")
            return self.default_value()
        if self.optional and value.get("upload") is None and not value.get("asset"):
            return {"alt": "", "position": "50% 50%"}
        cleaned = {}
        if value.get("upload") is not None:
            try:
                cleaned["upload"] = int(value["upload"])
            except (TypeError, ValueError):
                errors.add(path, "Choose a photograph.")
                return self.default_value()
        elif value.get("asset") in photo_library():
            cleaned["asset"] = value["asset"]
        else:
            errors.add(path, "Choose a photograph.")
            return self.default_value()
        alt = " ".join(str(value.get("alt") or "").split())
        if len(alt) > 250:
            errors.add(f"{path}.alt", "Keep the description under 250 characters.")
        cleaned["alt"] = "" if self.decorative else alt
        position = str(value.get("position") or "50% 50%").strip()
        cleaned["position"] = position if POSITION_RE.match(position) else "50% 50%"
        return cleaned

    def collect_uploads(self, value, found):
        if isinstance(value, dict) and value.get("upload") is not None:
            found.add(value["upload"])

    def resolve(self, value, uploads):
        """Uploads gain their files; a deleted upload falls back to this field's default photograph."""
        if "upload" not in value:
            return value
        asset = uploads.get(value["upload"])
        if asset is None:
            fallback = self.default_value()
            fallback["position"] = value.get("position", fallback["position"])
            return fallback
        resolved = dict(value)
        resolved.update(asset.as_image())
        if not self.decorative and not value.get("alt"):
            resolved["alt"] = asset.alt
        return resolved

    def ts_type(self):
        return "ImageValue"


class List(Field):
    """A repeatable group: cards, steps, questions. Editors can add, remove and reorder items."""

    type = "list"

    def __init__(self, label, fields, default=(), help="", min_items=0, max_items=24, item_label="title", item_name="item"):
        super().__init__(label, list(default), help)
        self.fields = fields
        self.min_items = min_items
        self.max_items = max_items
        self.item_label = item_label  # the field whose text names an item in the editor's collapsed view
        self.item_name = item_name  # what one item is called: "card", "step", "question"

    def empty_item(self):
        return {key: field.default_value() if not isinstance(field, (Text, Url)) else "" for key, field in self.fields.items()}

    def describe(self):
        data = super().describe()
        data.update(
            fields=[{"key": key, **field.describe()} for key, field in self.fields.items()],
            minItems=self.min_items,
            maxItems=self.max_items,
            itemLabel=self.item_label,
            itemName=self.item_name,
            empty=self.empty_item(),
        )
        return data

    def clean(self, value, path, errors):
        if not isinstance(value, list):
            errors.add(path, "Enter a list.")
            return self.default_value()
        items = []
        for i, item in enumerate(value):
            if not isinstance(item, dict):
                continue
            items.append(
                {key: field.clean(item.get(key, field.default_value()), f"{path}.{i}.{key}", errors) for key, field in self.fields.items()}
            )
        if len(items) < self.min_items:
            errors.add(path, f"Keep at least {self.min_items} {self.item_name}{'s' if self.min_items != 1 else ''}.")
        if len(items) > self.max_items:
            errors.add(path, f"Use at most {self.max_items} {self.item_name}s.")
        return items

    def collect_uploads(self, value, found):
        for item in value or []:
            for key, field in self.fields.items():
                field.collect_uploads(item.get(key), found)

    def resolve(self, value, uploads):
        return [{key: field.resolve(item[key], uploads) for key, field in self.fields.items()} for item in value]

    def ts_type(self):
        inner = "; ".join(f"{key}: {field.ts_type()}" for key, field in self.fields.items())
        return f"{{ {inner} }}[]"


class Section:
    """A part of a page, as a visitor sees it: "the big banner at the top", "the closing invitation".

    optional=True gives editors a switch to hide the whole section from the website (start_hidden=True: off
    until an editor switches it on). anchor is the section's id on the page, so "View on the website" can jump straight to it.
    """

    def __init__(self, key, label, help="", anchor="", optional=False, start_hidden=False, elsewhere=(), **fields):
        self.key = key
        self.label = label
        self.help = help
        self.anchor = anchor
        self.optional = optional
        self.elsewhere = list(elsewhere)
        self.fields = dict(fields)
        if optional:
            self.fields = {"visible": Toggle("Show this section on the website", default=not start_hidden), **self.fields}

    def describe(self):
        return {
            "key": self.key,
            "label": self.label,
            "help": self.help,
            "anchor": self.anchor,
            "optional": self.optional,
            "elsewhere": [item.describe() for item in self.elsewhere],
            "fields": [{"key": key, **field.describe()} for key, field in self.fields.items()],
        }


class Elsewhere:
    """Something visitors see in this section that is edited in another place, because other pages show it too
    (the facts strip, the contact details), because it is a list with its own screen (FAQs, calendar dates), or
    because it is a setting (admissions open or closed). The editor lists it in the section with a button that
    goes straight to it, so nothing on the page is a dead end.

    page: the slug of the page editor that holds it, with field its "section.field" path there;
    collection: one of COLLECTIONS, with query an optional filter for its list ("page__exact=why-ib");
    or setting="admissions" for the Admissions status screen.
    """

    # The lists, by model name, with the name the admin's menu gives them
    COLLECTIONS = {"event": "Calendar", "vacancy": "Vacancies", "galleryimage": "Gallery", "facility": "Facilities", "faq": "FAQs"}

    def __init__(self, text, page="", field="", setting="", collection="", query=""):
        if collection and collection not in self.COLLECTIONS:
            raise ValueError(f"Unknown collection {collection!r}")
        self.text = text
        self.page = page
        self.field = field
        self.setting = setting
        self.collection = collection
        self.query = query

    def describe(self):
        from django.urls import reverse

        from .. import pages

        if self.setting == "admissions":
            from ..models import SiteSettings

            settings_obj = SiteSettings.objects.first()
            href = reverse("admin:cms_sitesettings_change", args=[settings_obj.pk]) if settings_obj else reverse("admin:cms_sitesettings_changelist")
            where = "Admissions status"
        elif self.collection:
            href = reverse(f"admin:cms_{self.collection}_changelist") + (f"?{self.query}" if self.query else "")
            where = self.COLLECTIONS[self.collection]
        else:
            href = reverse("admin:cms_page_change", args=[self.page]) + (f"#f={self.field}" if self.field else "")
            where = pages.get_page(self.page).title
        return {"text": self.text, "where": where, "href": href}


class Page:
    """An editable page. `seo` holds the default search title (without the site suffix) and description."""

    def __init__(self, slug, title, path, sections, seo=None, help="", group="Pages"):
        self.slug = slug
        self.title = title
        self.path = path
        self.help = help
        self.group = group
        self.sections = list(sections)
        if seo is not None:
            title_default, description_default = seo
            self.sections.append(
                Section(
                    "seo",
                    "Search engines & sharing",
                    help="How this page appears in Google results and when a link to it is shared on WhatsApp or social media.",
                    title=Text(
                        "Page title", title_default, max_length=60, markup=False, required=True,
                        help="Shown as the blue link in search results. “ — AAEMS, Akkalkuwa” is added after it.",
                    ),
                    description=Text(
                        "Description", description_default, max_length=160, multiline=True, markup=False, required=True,
                        help="The grey summary under the link in search results. Aim for 140–155 characters.",
                    ),
                    image=Image(
                        "Picture when the link is shared", optional=True, shape="wide",
                        help="Shown with the link on WhatsApp, Facebook and similar apps. It is cut to a wide 1200 × 630 frame around the point you click.",
                        empty_text="Empty: the school's standard sharing picture is used (the flag-lined path to the main entrance).",
                    ),
                )
            )
        keys = [s.key for s in self.sections]
        assert len(keys) == len(set(keys)), f"Duplicate section key in page {slug}"

    def section_fields(self):
        for section in self.sections:
            for key, field in section.fields.items():
                yield section, key, field

    def defaults(self):
        doc = {}
        for section, key, field in self.section_fields():
            doc.setdefault(section.key, {})[key] = field.default_value()
        return doc

    def clean(self, doc):
        """Return (complete document, Errors). Missing values come from the defaults; unknown keys are dropped."""
        doc = doc if isinstance(doc, dict) else {}
        errors = Errors()
        cleaned = {}
        for section, key, field in self.section_fields():
            stored = doc.get(section.key)
            stored = stored if isinstance(stored, dict) else {}
            value = stored[key] if key in stored else field.default_value()
            cleaned.setdefault(section.key, {})[key] = field.clean(value, f"{section.key}.{key}", errors)
        return cleaned, errors

    def complete(self, doc):
        """A stored document made whole and safe to render, ignoring any validation problems."""
        return self.clean(doc)[0]

    def upload_ids(self, doc):
        found = set()
        for section, key, field in self.section_fields():
            field.collect_uploads(doc.get(section.key, {}).get(key), found)
        return found

    def resolve(self, doc):
        """The complete document with uploaded photographs resolved, as the public API serves it."""
        from cms.models import MediaAsset

        doc = self.complete(doc)
        ids = self.upload_ids(doc)
        uploads = {asset.id: asset for asset in MediaAsset.objects.filter(id__in=ids)} if ids else {}
        return {
            section.key: {key: field.resolve(doc[section.key][key], uploads) for key, field in section.fields.items()}
            for section in self.sections
        }

    def describe(self):
        return {
            "slug": self.slug,
            "title": self.title,
            "path": self.path,
            "help": self.help,
            "sections": [section.describe() for section in self.sections],
        }

    def ts_type(self):
        lines = []
        for section in self.sections:
            inner = "; ".join(f"{key}: {field.ts_type()}" for key, field in section.fields.items())
            lines.append(f"  {_ts_key(section.key)}: {{ {inner} }};")
        return "{\n" + "\n".join(lines) + "\n}"


def _ts_key(key):
    return key if re.match(r"^[A-Za-z_$][\w$]*$", key) else f'"{key}"'


def _copy(value):
    if isinstance(value, dict):
        return {k: _copy(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_copy(v) for v in value]
    return value
