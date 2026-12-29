/* Your photographs. The order here is the order on the page.

   Quickest way to add one:
     1. Put the image in  assets/imgs/photography/
     2. Copy a block below and change it.

   src       file name inside assets/imgs/photography/
   title     shown under the photo
   alt       what is in the picture, for people who can't see it
   caption, location, category, date    optional; leave "" to hide
   shape     "wide", "tall" or "square". Only used by the still grid that shows when
             the carousel can't run. Full screen always shows the whole photo.
   widths    optional; filled in by tools/add_photos.py, which also makes small
             fast copies and removes GPS data. See README.md.

   Everything after "=" must stay valid JSON (double quotes, no trailing commas),
   because tools/add_photos.py reads and rewrites this list. */
window.PHOTOGRAPHY = [
  {"src": "beach-sunset-palms.webp", "title": "", "alt": "Sunset over a rocky beach, with palms leaning out from the hillside.", "caption": "", "location": "", "category": "", "date": "", "shape": "tall", "widths": [640, 780]},
  {"src": "hawa-mahal.webp", "title": "", "alt": "The pink facade of Hawa Mahal in Jaipur above a busy street at dusk.", "caption": "", "location": "", "category": "", "date": "", "shape": "tall", "widths": [640, 960]},
  {"src": "pheran-in-snow.webp", "title": "", "alt": "Mayur in a long grey woollen cloak in a snowy valley of frosted trees.", "caption": "", "location": "", "category": "", "date": "", "shape": "tall", "widths": [640, 960]},
  {"src": "palm-road-red-jeep.webp", "title": "", "alt": "A red jeep parked on a road lined with palms and their shadows.", "caption": "", "location": "", "category": "", "date": "", "shape": "tall", "widths": [640, 964]},
  {"src": "monastery-monk.webp", "title": "", "alt": "A monk walking up the path to a brightly painted Buddhist monastery under a blue sky.", "caption": "", "location": "", "category": "", "date": "", "shape": "tall", "widths": [640, 960]},
  {"src": "valley-sun-ray.webp", "title": "", "alt": "A low sun throwing one long ray across layered, hazy hills.", "caption": "", "location": "", "category": "", "date": "", "shape": "wide", "widths": [640, 1280]},
  {"src": "albert-hall-night.webp", "title": "", "alt": "Albert Hall Museum in Jaipur lit blue and gold at night, with auto rickshaws in front.", "caption": "", "location": "", "category": "", "date": "", "shape": "tall", "widths": [640, 960]},
  {"src": "kongdori-snow.webp", "title": "", "alt": "Mayur in the snow beside a wooden sign reading Kongdori, altitude 3050 m.", "caption": "", "location": "", "category": "", "date": "", "shape": "wide", "widths": [640, 1280, 2200]},
  {"src": "house-under-palms.webp", "title": "", "alt": "A small house beneath tall coconut palms and a deep blue sky.", "caption": "", "location": "", "category": "", "date": "", "shape": "tall", "widths": [640, 960]},
  {"src": "carved-lamp-pillar.webp", "title": "", "alt": "A carved red stone lamp pillar in front of an ornate arcaded palace hall.", "caption": "", "location": "", "category": "", "date": "", "shape": "tall", "widths": [640, 960]},
  {"src": "river-valley-evening.webp", "title": "", "alt": "A green river curving through a valley in evening light, power lines overhead.", "caption": "", "location": "", "category": "", "date": "", "shape": "tall", "widths": [640, 960]},
  {"src": "golden-hour-portrait.webp", "title": "", "alt": "Mayur in sunglasses and a black shirt among trees in golden evening light.", "caption": "", "location": "", "category": "", "date": "", "shape": "tall", "widths": [640, 1086]},
  {"src": "stupa-prayer-flags.webp", "title": "", "alt": "A white stupa with strings of coloured prayer flags against a blue sky.", "caption": "", "location": "", "category": "", "date": "", "shape": "wide", "widths": [640, 1280]},
  {"src": "snow-road-tracks.webp", "title": "", "alt": "Tyre tracks running down a snow-covered road.", "caption": "", "location": "", "category": "", "date": "", "shape": "tall", "widths": [640, 900]},
  {"src": "carved-facade.webp", "title": "", "alt": "Carved sandstone facade with balconies and domes, the sun behind the roofline.", "caption": "", "location": "", "category": "", "date": "", "shape": "wide", "widths": [640, 1280]},
  {"src": "beach-lone-figure.webp", "title": "", "alt": "A person standing barefoot at the edge of the sea at sunset.", "caption": "", "location": "", "category": "", "date": "", "shape": "tall", "widths": [640, 780]},
  {"src": "hill-town.webp", "title": "", "alt": "A hill town spread across a wooded ridge above the haze.", "caption": "", "location": "", "category": "", "date": "", "shape": "wide", "widths": [640, 1280]},
  {"src": "snow-road-portrait.webp", "title": "", "alt": "Mayur in a red cap and grey jacket beside a snow-banked mountain road.", "caption": "", "location": "", "category": "", "date": "", "shape": "tall", "widths": [640, 960]},
  {"src": "hill-drive.webp", "title": "", "alt": "View from the back seat of a car on a hill road, with forest showing through the sunroof.", "caption": "", "location": "", "category": "", "date": "", "shape": "tall", "widths": [640, 960]},
  {"src": "hillside-cafe-street.webp", "title": "", "alt": "Cafes along a sunlit street below a forested hill.", "caption": "", "location": "", "category": "", "date": "", "shape": "tall", "widths": [640, 960]},
  {"src": "lake-shore-clouds.webp", "title": "", "alt": "A quiet lake shore under a wide, streaked sky.", "caption": "", "location": "", "category": "", "date": "", "shape": "tall", "widths": [640, 1280, 2200]}
];
