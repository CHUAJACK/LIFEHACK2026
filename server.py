#!/usr/bin/env python3
"""Lifeo storefront: static files plus a read-only JSON API over db/lifeo.db.

Standard library only.

    python3 db/seed.py     # build the catalogue once
    python3 server.py      # http://localhost:8000
"""
import json
import os
import sqlite3
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse

ROOT = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(ROOT, "db", "lifeo.db")

# The only values the sort parameter may reach the SQL text as.
SORTS = {
    "featured": "c.sort_order ASC, w.sort_order ASC",
    "price-asc": "w.price_cents ASC",
    "price-desc": "w.price_cents DESC",
    "name": "w.name ASC",
    "size-asc": "s.case_diameter_mm ASC",
    "size-desc": "s.case_diameter_mm DESC",
}

SELECT_WATCH = """
SELECT w.id, w.collection_slug, w.name, w.ref, w.price_cents, w.blurb, w.description,
       w.dial_note, w.limited_run, w.sort_order,
       c.name AS collection_name, c.type AS collection_type, c.tagline AS collection_tagline,
       c.movement_class,
       s.caliber, s.movement, s.beat_rate, s.power_reserve_hours, s.jewels, s.case_material,
       s.case_diameter_mm, s.case_thickness_mm, s.lug_to_lug_mm, s.lug_width_mm, s.crystal,
       s.water_resistance_m,
       d.case_shape, d.case_hex, d.dial_hex, d.guilloche, d.bezel, d.bezel_hex, d.index_shape,
       d.index_hex, d.hand_style, d.hand_hex, d.seconds_hex, d.subdials, d.date_window,
       d.gmt_hand, d.gmt_hex, d.city_ring, d.inner_24, d.seconds_hand, d.lume_hex, d.full_lume,
       d.ticks_per_second, d.gear_train, d.plate_hex, d.jewel_hex
FROM watches w
JOIN collections c ON c.slug = w.collection_slug
JOIN specs       s ON s.watch_id = w.id
JOIN dial_params d ON d.watch_id = w.id
"""

SPEC_KEYS = ("caliber", "movement", "beat_rate", "power_reserve_hours", "jewels", "case_material",
             "case_diameter_mm", "case_thickness_mm", "lug_to_lug_mm", "lug_width_mm", "crystal",
             "water_resistance_m")
DIAL_KEYS = ("case_shape", "case_hex", "dial_hex", "guilloche", "bezel", "bezel_hex", "index_shape",
             "index_hex", "hand_style", "hand_hex", "seconds_hex", "subdials", "date_window",
             "gmt_hand", "gmt_hex", "city_ring", "inner_24", "seconds_hand", "lume_hex",
             "full_lume", "ticks_per_second", "gear_train", "plate_hex", "jewel_hex")


class ApiError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status
        self.message = message


def connect():
    if not os.path.exists(DB_PATH):
        raise ApiError(503, "The catalogue has not been built yet. Run: python3 db/seed.py")
    con = sqlite3.connect("file:%s?mode=ro" % DB_PATH, uri=True)
    con.row_factory = sqlite3.Row
    return con


def shape(row):
    """Split one joined row into watch / collection / specs / dial."""
    r = dict(row)
    dial = {k: r.pop(k) for k in DIAL_KEYS}
    dial["subdials"] = json.loads(dial["subdials"]) if dial["subdials"] else None
    watch = {
        "id": r["id"], "name": r["name"], "ref": r["ref"], "price_cents": r["price_cents"],
        "blurb": r["blurb"], "description": r["description"], "dial_note": r["dial_note"],
        "limited_run": bool(r["limited_run"]),
        "collection": {
            "slug": r["collection_slug"], "name": r["collection_name"],
            "type": r["collection_type"], "tagline": r["collection_tagline"],
            "movement_class": r["movement_class"],
        },
        "specs": {k: r[k] for k in SPEC_KEYS},
        "dial": dial,
    }
    return watch


def attach_straps(con, watches):
    if not watches:
        return watches
    by_id = {w["id"]: w for w in watches}
    for w in watches:
        w["straps"] = []
    marks = ", ".join("?" * len(by_id))
    rows = con.execute(
        "SELECT id, watch_id, name, material, color_hex, is_default FROM straps "
        "WHERE watch_id IN (%s) ORDER BY is_default DESC, id ASC" % marks, list(by_id)).fetchall()
    for row in rows:
        by_id[row["watch_id"]]["straps"].append({
            "id": row["id"], "name": row["name"], "material": row["material"],
            "color_hex": row["color_hex"], "is_default": bool(row["is_default"]),
        })
    return watches


def num(params, key):
    raw = params.get(key, [None])[0]
    if raw in (None, ""):
        return None
    try:
        return float(raw)
    except ValueError:
        raise ApiError(400, "%s must be a number, got %r" % (key, raw))


# ── endpoints ────────────────────────────────────────────────────────────────

def list_collections(con, params):
    rows = con.execute("""
        SELECT c.slug, c.name, c.type, c.tagline, c.thesis, c.design_notes, c.movement_class,
               COUNT(w.id) AS model_count,
               MIN(w.price_cents) AS price_from, MAX(w.price_cents) AS price_to
        FROM collections c
        LEFT JOIN watches w ON w.collection_slug = c.slug
        GROUP BY c.slug
        ORDER BY c.sort_order
    """).fetchall()
    return {"collections": [dict(r) for r in rows]}


def get_collection(con, slug):
    row = con.execute("SELECT * FROM collections WHERE slug = ?", (slug,)).fetchone()
    if row is None:
        raise ApiError(404, "No collection called %r." % slug)
    watches = [shape(r) for r in con.execute(
        SELECT_WATCH + " WHERE w.collection_slug = ? ORDER BY w.sort_order", (slug,)).fetchall()]
    return {"collection": dict(row), "watches": attach_straps(con, watches)}


def list_watches(con, params):
    where, args = [], []

    slugs = [s for s in params.get("collection", []) if s]
    if slugs:
        where.append("w.collection_slug IN (%s)" % ", ".join("?" * len(slugs)))
        args += slugs

    movements = [m for m in params.get("movement", []) if m]
    if movements:
        where.append("c.movement_class IN (%s)" % ", ".join("?" * len(movements)))
        args += movements

    for key, clause in (("min_price", "w.price_cents >= ?"), ("max_price", "w.price_cents <= ?"),
                        ("min_dia", "s.case_diameter_mm >= ?"), ("max_dia", "s.case_diameter_mm <= ?"),
                        ("min_wr", "s.water_resistance_m >= ?")):
        value = num(params, key)
        if value is not None:
            where.append(clause)
            args.append(value)

    q = (params.get("q", [""])[0] or "").strip()
    if q:
        where.append("(w.name LIKE ? OR w.ref LIKE ? OR w.blurb LIKE ? OR c.name LIKE ? "
                     "OR c.type LIKE ? OR s.caliber LIKE ?)")
        args += ["%%%s%%" % q] * 6

    sort = params.get("sort", ["featured"])[0]
    if sort not in SORTS:
        raise ApiError(400, "Unknown sort %r. Use one of: %s" % (sort, ", ".join(SORTS)))

    sql = SELECT_WATCH
    if where:
        sql += " WHERE " + " AND ".join(where)
    sql += " ORDER BY " + SORTS[sort]

    watches = [shape(r) for r in con.execute(sql, args).fetchall()]
    return {"watches": attach_straps(con, watches), "count": len(watches), "sort": sort, "query": q}


def get_watch(con, watch_id):
    row = con.execute(SELECT_WATCH + " WHERE w.id = ?", (watch_id,)).fetchone()
    if row is None:
        raise ApiError(404, "No watch with reference %r." % watch_id)
    watch = attach_straps(con, [shape(row)])[0]
    related = [shape(r) for r in con.execute(
        SELECT_WATCH + " WHERE w.collection_slug = ? AND w.id != ? ORDER BY w.sort_order LIMIT 3",
        (watch["collection"]["slug"], watch_id)).fetchall()]
    return {"watch": watch, "related": attach_straps(con, related)}


def compare(con, params):
    ids = [i for i in (params.get("ids", [""])[0] or "").split(",") if i][:3]
    if not ids:
        return {"watches": []}
    rows = con.execute(
        SELECT_WATCH + " WHERE w.id IN (%s)" % ", ".join("?" * len(ids)), ids).fetchall()
    found = {r["id"]: shape(r) for r in rows}
    watches = attach_straps(con, [found[i] for i in ids if i in found])
    return {"watches": watches, "missing": [i for i in ids if i not in found]}


def facets(con, params):
    row = con.execute("""
        SELECT MIN(w.price_cents) AS price_min, MAX(w.price_cents) AS price_max,
               MIN(s.case_diameter_mm) AS dia_min, MAX(s.case_diameter_mm) AS dia_max
        FROM watches w JOIN specs s ON s.watch_id = w.id
    """).fetchone()
    collections = con.execute("""
        SELECT c.slug, c.name, c.type, COUNT(w.id) AS model_count
        FROM collections c LEFT JOIN watches w ON w.collection_slug = c.slug
        GROUP BY c.slug ORDER BY c.sort_order
    """).fetchall()
    movements = con.execute(
        "SELECT movement_class, COUNT(*) AS n FROM collections GROUP BY movement_class").fetchall()
    return {
        "price": {"min": row["price_min"], "max": row["price_max"]},
        "diameter": {"min": row["dia_min"], "max": row["dia_max"]},
        "collections": [dict(r) for r in collections],
        "movements": [dict(r) for r in movements],
    }


def route(path, params):
    parts = [unquote(p) for p in path.strip("/").split("/")][1:]  # drop "api"
    con = connect()
    try:
        if parts == ["collections"]:
            return list_collections(con, params)
        if len(parts) == 2 and parts[0] == "collections":
            return get_collection(con, parts[1])
        if parts == ["watches"]:
            return list_watches(con, params)
        if len(parts) == 2 and parts[0] == "watches":
            return get_watch(con, parts[1])
        if parts == ["compare"]:
            return compare(con, params)
        if parts == ["search"]:
            return list_watches(con, params)
        if parts == ["facets"]:
            return facets(con, params)
        raise ApiError(404, "No API route at /%s." % "/".join(["api"] + parts))
    finally:
        con.close()


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api" or parsed.path.startswith("/api/"):
            self.serve_api(parsed)
        else:
            super().do_GET()

    def serve_api(self, parsed):
        try:
            payload, status = route(parsed.path, parse_qs(parsed.query)), 200
        except ApiError as exc:
            payload, status = {"error": exc.message}, exc.status
        except Exception as exc:  # noqa: BLE001 - surface the reason, do not hang the page
            payload, status = {"error": "%s: %s" % (type(exc).__name__, exc)}, 500

        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, fmt, *args):
        if "/api/" in (args[0] if args else ""):
            super().log_message(fmt, *args)


def main():
    port = int(sys.argv[1] if len(sys.argv) > 1 else os.environ.get("PORT", 8000))
    if not os.path.exists(DB_PATH):
        print("db/lifeo.db is missing. Build it first:  python3 db/seed.py\n", file=sys.stderr)
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print("Lifeo running at http://localhost:%d  (ctrl-c to stop)" % port)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nstopped")


if __name__ == "__main__":
    main()
