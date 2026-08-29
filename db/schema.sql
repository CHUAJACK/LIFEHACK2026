-- Lifeo catalog schema.
-- Rebuilt from scratch by db/seed.py; nothing here is written at runtime.

PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS dial_params;
DROP TABLE IF EXISTS straps;
DROP TABLE IF EXISTS specs;
DROP TABLE IF EXISTS watches;
DROP TABLE IF EXISTS collections;

CREATE TABLE collections (
  slug           TEXT PRIMARY KEY,
  name           TEXT NOT NULL,
  type           TEXT NOT NULL,           -- dress | dive | chronograph | gmt | field | skeleton
  tagline        TEXT NOT NULL,
  thesis         TEXT NOT NULL,
  design_notes   TEXT NOT NULL,
  movement_class TEXT NOT NULL,           -- mechanical | quartz
  sort_order     INTEGER NOT NULL
);

CREATE TABLE watches (
  id              TEXT PRIMARY KEY,
  collection_slug TEXT NOT NULL REFERENCES collections(slug),
  name            TEXT NOT NULL,
  ref             TEXT NOT NULL UNIQUE,
  price_cents     INTEGER NOT NULL,
  blurb           TEXT NOT NULL,          -- grid cards
  description     TEXT NOT NULL,          -- two paragraphs, product page
  dial_note       TEXT NOT NULL,          -- why this dial is drawn the way it is
  limited_run     INTEGER NOT NULL DEFAULT 0,
  sort_order      INTEGER NOT NULL
);

-- Typed columns so filtering and the compare matrix are real SQL, not string matching.
CREATE TABLE specs (
  watch_id            TEXT PRIMARY KEY REFERENCES watches(id) ON DELETE CASCADE,
  caliber             TEXT NOT NULL,
  movement            TEXT NOT NULL,      -- Automatic | Hand-wound | Quartz
  beat_rate           TEXT,               -- NULL for quartz
  power_reserve_hours INTEGER,            -- NULL for quartz
  jewels              INTEGER,
  case_material       TEXT NOT NULL,
  case_diameter_mm    REAL NOT NULL,
  case_thickness_mm   REAL NOT NULL,
  lug_to_lug_mm       REAL NOT NULL,
  lug_width_mm        INTEGER NOT NULL,
  crystal             TEXT NOT NULL,
  water_resistance_m  INTEGER NOT NULL
);

CREATE TABLE straps (
  id         INTEGER PRIMARY KEY,
  watch_id   TEXT NOT NULL REFERENCES watches(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  material   TEXT NOT NULL,
  color_hex  TEXT NOT NULL,
  is_default INTEGER NOT NULL DEFAULT 0
);

-- Everything the SVG renderer needs, one row per watch.
CREATE TABLE dial_params (
  watch_id          TEXT PRIMARY KEY REFERENCES watches(id) ON DELETE CASCADE,
  case_shape        TEXT NOT NULL,        -- round | cushion | tonneau
  case_hex          TEXT NOT NULL,
  dial_hex          TEXT NOT NULL,
  guilloche         TEXT,                 -- concentric | rays | sector | NULL
  bezel             TEXT,                 -- plain | coin | dive60 | gmt24 | tachy
  bezel_hex         TEXT,
  index_shape       TEXT NOT NULL,        -- baton | dot | triangle | roman | arabic | slot
  index_hex         TEXT NOT NULL,
  hand_style        TEXT NOT NULL,        -- dauphine | sword | cathedral | snowflake | syringe | baton
  hand_hex          TEXT NOT NULL,
  seconds_hex       TEXT NOT NULL,
  subdials          TEXT,                 -- JSON array of {pos, kind, fill}
  date_window       TEXT,                 -- '3' | '6' | NULL
  gmt_hand          INTEGER NOT NULL DEFAULT 0,
  gmt_hex           TEXT,                 -- colour of the 24-hour hand when gmt_hand = 1
  city_ring         INTEGER NOT NULL DEFAULT 0,  -- world timer: 24 named positions
  inner_24          INTEGER NOT NULL DEFAULT 0,  -- field watches: printed 13-24 inner track
  seconds_hand      INTEGER NOT NULL DEFAULT 1,
  lume_hex          TEXT,                 -- NULL when the dial carries no luminous material
  full_lume         INTEGER NOT NULL DEFAULT 0,  -- 1 = the whole plate glows, indices go dark
  ticks_per_second  INTEGER NOT NULL,     -- 6 or 8 = mechanical sweep, 1 = quartz step
  gear_train        INTEGER NOT NULL DEFAULT 0,  -- 0 none | 1 open heart at 6 | 2 full skeleton
  plate_hex         TEXT,                 -- bridge colour when gear_train > 0
  jewel_hex         TEXT                  -- ruby bearing colour when gear_train > 0
);

CREATE INDEX idx_watches_collection ON watches(collection_slug);
CREATE INDEX idx_watches_price      ON watches(price_cents);
