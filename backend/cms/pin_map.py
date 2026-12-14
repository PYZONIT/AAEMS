"""The campus map in the Facilities admin: click the aerial photograph to place a space's pin.

Pins are stored as percentages across and down the aerial photograph, exactly as the website's campus
explorer draws them (frontend/src/components/CampusExplorer.tsx), so a click here lands on the same spot there.
"""

from .models import Facility, Page
from .pages import get_page
from .pages.library import library_url, photo_library

# Where the website puts a space's pin while its pin boxes are empty (frontend/src/data/facilities.ts).
# A test keeps this in step with that file.
DEFAULT_PINS = {
    "smart-classrooms": (53, 27),
    "library-reading-room": (68, 30),
    "robotics-lab": (86, 37),
    "sports-grounds": (62, 70),
    "swimming-pool": (82, 61),
    "organic-farm": (74, 81),
    "hostels": (93, 50),
}


def campus_aerial():
    """The aerial photograph the website shows under the map (the Campus page's live choice)."""
    page = Page.objects.filter(slug="campus").first()
    image = get_page("campus").resolve(page.published if page else {})["explorer"]["aerial"]
    if image.get("urls"):  # an uploaded photograph
        urls = {int(w): u for w, u in image["urls"].items()}
        width = max((w for w in urls if w <= 1600), default=min(urls))
        return {"src": urls[width], "w": image["w"], "h": image["h"]}
    meta = photo_library().get(image.get("asset"), {})
    return {"src": library_url(image.get("asset"), 1500), "w": meta.get("w", 1500), "h": meta.get("h", 765)}


def effective_pin(facility):
    """The pin visitors see: the one set here, else the website's built-in one (or none)."""
    if facility.pin_x is not None and facility.pin_y is not None:
        return {"x": facility.pin_x, "y": facility.pin_y, "approx": False}
    default = DEFAULT_PINS.get(facility.slug)
    return {"x": default[0], "y": default[1], "approx": True} if default else None


def map_data(facility):
    """Everything the picker needs, as JSON-ready data."""
    others = []
    for other in Facility.objects.exclude(pk=facility.pk if facility else None):
        pin = effective_pin(other)
        if pin:
            others.append({"name": other.name, **pin})
    default = DEFAULT_PINS.get(facility.slug) if facility else None
    return {
        "aerial": campus_aerial(),
        "others": others,
        "default": {"x": default[0], "y": default[1]} if default else None,
    }
