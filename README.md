# Lifeo

A storefront for a fictional watch house. Six collections, twenty-four references, and not a single
image file: every watch is drawn in the browser out of circles, rectangles, lines, polygons and arcs,
using parameters read from a real SQLite catalogue — and every dial on every page is running against
your system clock.

## Run it

```sh
python3 db/seed.py     # build db/lifeo.db from schema.sql + catalog.py (only needed once)
python3 server.py      # http://localhost:8000
```

Standard library only — no pip installs, no npm, no build step. `python3 server.py 9000` or
`PORT=9000 python3 server.py` to use another port.

The pages fetch their data from the API, so they need the server; opening `index.html` straight off
disk will show you the catalogue-did-not-load state.

## What is where

```
server.py            static files + /api/* routes, stdlib http.server and sqlite3
db/schema.sql        five tables
db/catalog.py        every word of the catalogue copy, plus the dial parameters
db/seed.py           builds db/lifeo.db; idempotent, re-runnable
db/lifeo.db          generated — edit db/catalog.py and re-seed instead

index.html           hero dial, collection tiles, the world-time wall
collections.html     all 24, filter/sort/search, compare picker
collection.html      ?c=<slug> — one collection and its argument
watch.html           ?id=<id> — one reference and the dial playground
compare.html         ?ids=a,b,c — spec matrix and dials at true relative size
cart.html            the bag and a checkout that runs end to end
about.html           how the watches are drawn and where the data lives

js/watch-svg.js      the renderer: one dial_params row in, an <svg> out
js/clock.js          one requestAnimationFrame loop for every dial on the page
js/api.js            fetch wrapper and the formatters
js/cart.js           the bag, in localStorage
js/ui.js             masthead, tick rail, lume view, search, cards
js/{home,catalog,collection,product,compare,checkout,about}.js   one per page
css/tokens.css       palette, type scale, and the lume-view overrides
```

## The API

| Route | What it gives you |
| --- | --- |
| `GET /api/collections` | the six collections with model counts and price ranges |
| `GET /api/collections/<slug>` | one collection and its references |
| `GET /api/watches` | filtered list — `collection`, `movement`, `min_price`, `max_price`, `min_dia`, `max_dia`, `min_wr`, `q`, `sort` |
| `GET /api/watches/<id>` | one reference with specs, straps, dial parameters and three related |
| `GET /api/compare?ids=a,b,c` | the rows behind the compare matrix |
| `GET /api/search?q=` | the same query as `/api/watches`, by name |
| `GET /api/facets` | price and diameter bounds, collections, movement classes |

Every value is bound as a parameter and `sort` maps through a fixed whitelist, so nothing typed into
a filter reaches the SQL text. The database is opened read-only.

```sh
curl -s 'localhost:8000/api/watches?collection=sounder&sort=price-desc' | python3 -m json.tool
```

## Changing the catalogue

All copy and dial parameters live in `db/catalog.py`. Edit a watch there, run `python3 db/seed.py`,
reload — the illustration and the spec sheet both change, because they read the same row. A dial is
described by things like `case_shape`, `bezel`, `index_shape`, `hand_style`, `guilloche`,
`subdials`, `gear_train` and `ticks_per_second`; the renderer reads them and draws accordingly.

`ticks_per_second` is worth knowing about: it comes from the calibre's beat rate — 6 for a
21,600 vph movement, 8 for 28,800, 1 for the quartz Bivouac — and it is what makes the mechanical
watches sweep and the quartz one step. Put them side by side on the home page and you can see it.

## Things worth trying

- The moon in the header switches to **lume view**. Compare `snd-04` (whole dial glows, markers go
  dark), `biv-04` (unreadable until the lights go out) and `mer-04` (no lume at all, stays dark).
- On any product page, **drag the dial** to set the time, or use the arrow keys. Drag past midnight
  and the date rolls over.
- On a Circuit, the **chronograph** actually runs — the registers move and the running-seconds
  subdial keeps time independently.
- Press `/` anywhere to search.

## Notes

Lifeo is invented. The brand, the collections, the references, the calibres and the prices are all
fictional, and nothing is for sale — the bag and the checkout work anyway so the whole flow is
walkable. Responsive to 375px, keyboard operable throughout, and `prefers-reduced-motion` is
honoured in both the CSS and the animation loop.
