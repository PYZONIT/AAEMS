"""Field groups that recur on many pages, so each looks and reads the same in the editor."""

from .fields import Image, Link, List, Section, Text

ACCENT_HELP = "Put *stars* around the words to show in gold italics."


def heading(eyebrow="", title="", lead="", lead_label="Introduction", lead_max=400):
    """The usual section opening: a small label, a headline with a gold accent, and an introduction."""
    fields = {
        "eyebrow": Text("Small label", eyebrow, max_length=60, markup=False, help="The short line in capitals above the headline."),
        "title": Text("Headline", title, max_length=90, required=True, help=ACCENT_HELP),
    }
    if lead is not None:
        fields["lead"] = Text(lead_label, lead, max_length=lead_max, multiline=True)
    return fields


def buttons(default, label="Buttons", max_items=2, help="The first button is the main one."):
    return List(
        label,
        {"label": Text("Button words", max_length=60, markup=False, required=True), "href": _href()},
        default=[{"label": l, "href": h} for l, h in default],
        max_items=max_items,
        item_label="label",
        item_name="button",
        help=help,
    )


def _href():
    from .fields import Url

    return Url("Goes to", required=True, help="A page on this site such as /admissions, a part of this page such as #faq, or a full https:// address.")


def cta(eyebrow, title, text, actions, image=None, position="50% 50%", key="cta", optional=False):
    """The closing invitation on a deep green band, with up to two buttons and (optionally) a photograph."""
    fields = {
        **heading(eyebrow, title, None),
        "text": Text("Text", text, max_length=400, multiline=True),
        "actions": buttons(actions),
    }
    if image:
        fields["image"] = Image("Photograph", {"asset": image, "position": position}, decorative=True, shape="portrait",
                                help="Shown in the arch beside the text on larger screens.")
    return Section(key, "Closing invitation", help="The green band at the end of the page.", optional=optional, **fields)


__all__ = ["heading", "buttons", "cta", "ACCENT_HELP", "Link"]
