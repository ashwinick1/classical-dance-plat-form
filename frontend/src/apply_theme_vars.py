#!/usr/bin/env python3
"""
Makes the site's stylesheets follow the colours saved in Admin > Website settings.

Run ONCE from the frontend/src folder:   python3 apply_theme_vars.py

It rewrites e.g.  #064b4b  ->  var(--site-primary, #064b4b)
The original colour stays as the fallback, so the site looks exactly the same until
an admin saves a different colour. Safe to run again (already converted colours are skipped).
"""
import glob, re, sys

MAP = {
    "#064b4b": "--site-primary",
    "#073e40": "--site-primary-dark", "#053a3a": "--site-primary-dark",
    "#0b6460": "--site-primary-mid", "#0a6a68": "--site-primary-mid",
    "#c9aa65": "--site-secondary",
    "#f2d27d": "--site-secondary-light",
    "#fffaf1": "--site-background",
    "#fffaf2": "--site-card",
    "#282522": "--site-text",
    "#e3d3b4": "--site-line",
}
SKIP = {"AdminApp.css", "index.css"}          # the admin panel keeps its own fixed colours
HEX = re.compile(r"#[0-9a-fA-F]{6}\b")
ALREADY = re.compile(r"var\(--site-[a-z-]+,\s*$")

total = 0
for path in sorted(glob.glob("*.css")):
    if path in SKIP:
        continue
    css = open(path, encoding="utf-8").read()
    changed = 0

    def swap(m):
        global changed
        name = MAP.get(m.group(0).lower())
        if not name or ALREADY.search(css[max(0, m.start() - 40):m.start()]):
            return m.group(0)
        changed += 1
        return f"var({name}, {m.group(0)})"

    new = HEX.sub(swap, css)
    if changed:
        open(path, "w", encoding="utf-8").write(new)
        print(f"{path}: {changed} colours converted")
        total += changed

print(f"Done. {total} colours converted." if total else "Nothing to convert (already done).")
