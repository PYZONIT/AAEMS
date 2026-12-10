"""Crop and export the December 2026 photographs to the Launch Handbook Part C standard:
WebP, sRGB, no metadata, fixed widths, a size budget per width. Crops are fractions of the upright image.

Usage: python export_photos.py "<folder: AAEMS Website Images (selected 7 Dec 2026)>" frontend/public/images/opt [preview-folder]
Set ONLY=key1,key2 to export some photographs only. Needs Pillow."""
import io, os, sys
from PIL import Image, ImageOps, ImageCms

SRC, OUT = sys.argv[1], sys.argv[2]
PREVIEW = sys.argv[3] if len(sys.argv) > 3 else None
HERO, SECTION, CARD, PORTRAIT = [2400, 1600, 800], [1200, 800], [800, 600], [1200, 900, 600]

jobs = {
  # key: (file, (x0, y0, x1, y1), widths)
  "entrance-path":     ("01 Home hero/HERO-1_recommended_entrance-path_video-frame-3Dec-clip0070.jpg", (0.18, 0.0, 0.84, 0.66), HERO),
  "entrance-closer":   ("01 Home hero/HERO-1b_closer-version_video-frame-3Dec-clip0070.jpg", (0.18, 0.0, 0.82, 1.0), [1200, 800]),
  "entrance-front":    ("01 Home hero/HERO-1b_closer-version_video-frame-3Dec-clip0070.jpg", (0.11, 0.0, 0.89, 1.0), [1600, 1200, 800]),
  "main-building":     ("01 Home hero/HERO-2_main-block-low-angle_DJI_20261203092209_0028_D.JPG", (0.0, 0.07, 0.86, 0.93), HERO),
  "sunrise-fields":    ("01 Home hero/HERO-3_sunrise_video-frame-4Dec-clip0040.jpg", (0.13, 0.0, 1.0, 0.87), [1600, 1200, 800]),
  "front-evening":     ("02 Campus and drone/CAMPUS_front-evening-light_video-frame-3Dec-clip0084.jpg", (0, 0, 1, 1), HERO),
  "golden-hour":       ("02 Campus and drone/CAMPUS_golden-hour_cropped-from-DJI_0080.jpg", (0, 0, 1, 1), [1600, 1200, 800]),
  "students-path":     ("02 Campus and drone/STUDENTS_walking-to-main-block_drone_WhatsApp-8Dec.jpeg", (0, 0, 1, 1), [1600, 1200, 800]),
  "sports-field":      ("02 Campus and drone/SPORTS_grounds-aerial_drone_WhatsApp-8Dec.jpeg", (0, 0, 1, 1), [1600, 1200, 800]),
  "tree-lined-path":    ("02 Campus and drone/CAMPUS_tree-lined-path-from-above_WhatsApp-8Dec.jpeg", (0, 0, 1, 1), [1600, 1200, 800]),
  "flag-walk":         ("01 Home hero/HERO-1b_closer-version_video-frame-3Dec-clip0070.jpg", (0.18, 0.0, 0.82, 1.0), [1600, 1200, 800]),
  "pt-formation":      ("02 Campus and drone/PT_students-in-formation_NEEDS-CROP_DJI_20261204094351_0066_D.JPG", (0.17, 0.28, 0.89, 1.0), [1200, 800, 600]),
  "gallery-walk":      ("03 Classroom - top picks/20261203_155425.jpg", (0.11, 0.0, 0.56, 1.0), [900, 600]),
  "newspapers-group":  ("03 Classroom - top picks/20261203_160103.jpg", (0.605, 0.05, 1.0, 0.94), [900, 600]),
  "newspaper-cutting": ("03 Classroom - top picks/20261203_160411.jpg", (0.455, 0.235, 0.80, 1.0), [900, 600]),
  "learning-station":  ("03 Classroom - top picks/20261203_155910.jpg", (0.15, 0.0, 0.75, 0.8), CARD),
  "boy-reading":       ("03 Classroom - top picks/20261203_161225.jpg", (0.04, 0.0, 0.885, 1.0), SECTION),
  "worksheets-group":  ("04 Classroom - more options/20261203_155322.jpg", (0.37, 0.0, 0.82, 1.0), PORTRAIT),
  "classroom-lesson":  ("04 Classroom - more options/20261203_155855.jpg", (0.19, 0.0, 0.805, 0.82), CARD),
  "media-unit":        ("04 Classroom - more options/20261203_155708.jpg", (0.25, 0.0, 1.0, 1.0), [1600, 800, 600]),
}
only = set(os.environ.get("ONLY", "").split(",")) - {""}

srgb = ImageCms.createProfile("sRGB")
def load(path):
    im = Image.open(path)
    icc = im.info.get("icc_profile")
    im = ImageOps.exif_transpose(im)
    if icc:
        try:
            im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), srgb, outputMode="RGB")
        except Exception:
            pass
    return im.convert("RGB")

for key, (rel, (x0, y0, x1, y1), widths) in jobs.items():
    if only and key not in only:
        continue
    im = load(os.path.join(SRC, rel))
    W, H = im.size
    crop = im.crop((round(x0 * W), round(y0 * H), round(x1 * W), round(y1 * H)))
    cw, ch = crop.size
    for w in widths:
        w2 = min(w, cw)
        out = crop.resize((w2, round(ch * w2 / cw)), Image.LANCZOS)
        p = os.path.join(OUT, f"{key}-{w}.webp")
        budget = {2400: 350, 1600: 250, 1200: 150, 900: 100, 800: 80, 600: 60}.get(w, 250) if w == widths[0] else 10**6
        q = 78
        while True:
            out.save(p, "WEBP", quality=q, method=6)  # no exif/icc passed: metadata stripped
            if os.path.getsize(p) <= budget * 1024 or q <= 60:
                break
            q -= 3
        print(f"{key}-{w}.webp {out.size} q{q} {os.path.getsize(p)//1024} KB")
    if PREVIEW:
        pv = crop.copy(); pv.thumbnail((700, 700)); pv.save(os.path.join(PREVIEW, f"c_{key}.jpg"), quality=80)
    if key == "entrance-path":
        # Social sharing image, 1200 x 630, JPEG
        tw, th = 1200, 630
        r = max(tw / cw, th / ch)
        og = crop.resize((round(cw * r), round(ch * r)), Image.LANCZOS)
        l = (og.width - tw) // 2; t = (og.height - th) // 2
        og = og.crop((l, t, l + tw, t + th))
        p = os.path.join(OUT, "..", "og-image.jpg")
        og.save(p, "JPEG", quality=82, optimize=True, progressive=True)
        print("og-image.jpg", og.size, os.path.getsize(p)//1024, "KB")
