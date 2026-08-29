#!/usr/bin/env python3
"""Build db/lifeo.db from db/schema.sql and db/catalog.py.

Idempotent: the schema drops every table before recreating it, so running this
again rebuilds the catalogue from scratch.

    python3 db/seed.py
"""
import os
import sqlite3
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import catalog  # noqa: E402

DB_PATH = os.path.join(HERE, "lifeo.db")
SCHEMA_PATH = os.path.join(HERE, "schema.sql")


def insert(cur, table, row):
    cols = list(row)
    cur.execute(
        "INSERT INTO %s (%s) VALUES (%s)" % (table, ", ".join(cols), ", ".join("?" * len(cols))),
        [row[c] for c in cols],
    )


def main():
    with open(SCHEMA_PATH, encoding="utf-8") as fh:
        schema = fh.read()

    con = sqlite3.connect(DB_PATH)
    con.executescript(schema)
    cur = con.cursor()

    for order, col in enumerate(catalog.COLLECTIONS):
        insert(cur, "collections", dict(col, sort_order=order))

    seen_in_collection = {}
    for watch in catalog.WATCHES:
        slug = watch["collection"]
        order = seen_in_collection.get(slug, 0)
        seen_in_collection[slug] = order + 1

        insert(cur, "watches", dict(
            id=watch["id"], collection_slug=slug, name=watch["name"], ref=watch["ref"],
            price_cents=watch["price_cents"], blurb=watch["blurb"],
            description=watch["description"], dial_note=watch["dial_note"],
            limited_run=watch["limited_run"], sort_order=order,
        ))
        insert(cur, "specs", dict(watch["specs"], watch_id=watch["id"]))
        insert(cur, "dial_params", dict(watch["dial"], watch_id=watch["id"]))
        for strap in watch["straps"]:
            insert(cur, "straps", dict(strap, watch_id=watch["id"]))

    con.commit()

    counts = {t: con.execute("SELECT COUNT(*) FROM " + t).fetchone()[0]
              for t in ("collections", "watches", "specs", "straps", "dial_params")}
    defaults = con.execute(
        "SELECT watch_id FROM straps GROUP BY watch_id HAVING SUM(is_default) != 1").fetchall()
    orphans = con.execute(
        "SELECT id FROM watches w WHERE NOT EXISTS "
        "(SELECT 1 FROM collections c WHERE c.slug = w.collection_slug)").fetchall()
    con.close()

    if defaults:
        sys.exit("each watch needs exactly one default strap; wrong: %s" % [r[0] for r in defaults])
    if orphans:
        sys.exit("watches point at collections that do not exist: %s" % [r[0] for r in orphans])

    print("built %s" % DB_PATH)
    for table, n in counts.items():
        print("  %-12s %3d" % (table, n))


if __name__ == "__main__":
    main()
