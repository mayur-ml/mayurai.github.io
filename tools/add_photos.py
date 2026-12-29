"""Add photographs to the site.

    pip install pillow
    python tools/add_photos.py path/to/photo.jpg [more photos or folders ...]

For each photograph this:
  * writes WebP copies (up to 640, 1280 and 2200 px wide) to assets/imgs/photography/
  * removes all metadata, including GPS position
  * adds an entry to assets/data/photography.js

Then open assets/data/photography.js and write the title, alt text and caption.
Your original files are never changed.
"""
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/imgs/photography"
DATA = ROOT / "assets/data/photography.js"
WIDTHS = (640, 1280, 2200)
TYPES = {".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff"}


def load():
    text = DATA.read_text(encoding="utf-8")
    head, body = text.split("window.PHOTOGRAPHY =", 1)
    return head, json.loads(body.strip().rstrip(";"))


def save(head, photos):
    rows = ",\n".join("  " + json.dumps(p, ensure_ascii=False) for p in photos)
    DATA.write_text(f"{head}window.PHOTOGRAPHY = [\n{rows}\n];\n", encoding="utf-8")


def add(path, photos):
    name = re.sub(r"[^a-z0-9]+", "-", path.stem.lower()).strip("-") or "photo"
    src = name + ".webp"
    if any(p["src"] == src for p in photos):
        print(f"skipped  {path.name}: {src} is already on the page")
        return
    image = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    ratio = image.width / image.height
    shape = "wide" if ratio > 1.15 else "tall" if ratio < 0.87 else "square"
    widths = [w for w in WIDTHS if w < image.width]
    if image.width < WIDTHS[-1]:
        widths.append(image.width)
    for w in widths:
        size = (w, round(image.height * w / image.width))
        image.resize(size, Image.LANCZOS).save(OUT / f"{name}-{w}.webp", quality=78, method=6)

    entry = {"src": src, "title": "", "alt": "", "caption": "", "location": "",
             "category": "", "date": "", "shape": shape, "widths": widths}
    empty = [i for i, p in enumerate(photos) if not p["src"]]
    match = [i for i in empty if photos[i].get("shape") == shape] or empty
    if match:
        photos[match[0]] = entry
    else:
        photos.append(entry)
    print(f"added    {path.name} as {src} ({shape})")


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    files = []
    for arg in map(Path, sys.argv[1:]):
        files += sorted(arg.iterdir()) if arg.is_dir() else [arg]
    OUT.mkdir(parents=True, exist_ok=True)
    head, photos = load()
    for f in files:
        if f.suffix.lower() in TYPES:
            add(f, photos)
        elif f.is_file():
            print(f"skipped  {f.name}: save it as JPG or PNG first")
    save(head, photos)


main()
