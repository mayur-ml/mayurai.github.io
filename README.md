# mayurai.com

A static site: HTML, CSS and JavaScript with no build step. The only libraries
are three.js, used by the intro card, and ogl, used by the photo carousel.
GitHub Pages serves the folder as it is. `CNAME` holds the domain.

To preview it, run `python -m http.server 8000` here and open http://localhost:8000.
Double-clicking `index.html` also works, but the intro then shows a flat card.

## Where things are

| To change | Edit |
| --- | --- |
| Any text, job, project, article or link | `index.html` |
| Photographs | `assets/data/photography.js` and `assets/imgs/photography/` |
| Colours, type, layout | `assets/css/site.css` (colours are at the top) |
| Timeline, gallery, form | `assets/js/site.js` |
| Navigation pills | links in `index.html`, behaviour in `assets/js/pill-nav.js`, colours at `.pill-nav` in `site.css` |
| The send button | Look and feel under `createSling` in `assets/js/site.js`; workings in `assets/js/sling.js` |
| The four working project figures | `assets/js/figures.js` |

The timeline in Experience reads `data-from` and `data-to` on each role, so
block heights and year marks follow the dates.

## Adding photographs

    pip install pillow
    python tools/add_photos.py path/to/photo.jpg

This makes small fast copies, removes GPS and other metadata, and adds the photo to
the list. Then write the title, alt text and caption in
`assets/data/photography.js`. To do it by hand instead, follow the note at the top
of that file.

The order of the lines is the order on the page. Delete a line to hide a photo.

## Fonts

Anek Latin (Ek Type) and Tiro Devanagari Marathi (Tiro Typeworks), both under the
SIL Open Font License. See `assets/fonts/LICENSE.txt`. The files hold only the
characters this site uses, so text in a new script needs a new font file.

## The intro

Visitors see the lanyard card once per browser tab session, then the site. Links to
a section, such as `mayurai.com/#projects`, skip it. Open `/?intro` to see it again.

* Settings (finish, metal, gravity, size and so on): top of `assets/js/intro.js`
* Card art: `card-front.png`, `card-back.webp` (1024 x 1440) and `band.webp` in `assets/imgs/intro/`
* To remove it, delete the `INTRO` section and the `intro.js` line from `index.html`,
  and the "Replay intro" button in the footer

`assets/js/lanyard.min.js` is built from `tools/lanyard/`. Only rebuild it if you
change those files (needs Node):

    npm install --no-save three esbuild
    npx esbuild tools/lanyard/entry.js --bundle --minify --format=iife --target=es2020 --outfile=assets/js/lanyard.min.js

Don't upload `node_modules`.

## The photo carousel

It reads the same list as before, `assets/data/photography.js`. Settings are under
`CAROUSEL` in `assets/js/site.js`. Each photo keeps its own shape. Browsers without WebGL 2 get a still grid instead.

To rebuild `assets/js/carousel.min.js` from `tools/carousel/`:

    npm install --no-save ogl esbuild
    npx esbuild tools/carousel/entry.js --bundle --minify --format=iife --target=es2020 --outfile=assets/js/carousel.min.js
