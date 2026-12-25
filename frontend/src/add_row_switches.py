#!/usr/bin/env python3
"""Marketplace home section: show or hide the Categories, Products and Vendors rows from Admin.
Run from frontend/src. Safe to run twice (.bak-rows)."""
import re, shutil, sys

p = "HomeMarketplace.jsx"
s = open(p, encoding="utf-8").read()
if "market_show_cats" in s:
    print(p, "already done.")
else:
    n_total = 0
    for comp, key in (("Categories", "market_show_cats"), ("Products", "market_show_products"), ("Vendors", "market_show_vendors")):
        pat = re.compile(r"^      (<%s items=\{[^\n]*/>)$" % comp, re.M)
        s, n = pat.subn(lambda m: '      {settings?.%s !== "no" && %s}' % (key, m.group(1)), s, count=1)
        n_total += n
    if n_total != 3: sys.exit("Could not find the three rows in HomeMarketplace.jsx. Nothing changed. Send me a screenshot of the bottom of that file.")
    shutil.copy(p, p + ".bak-rows")
    open(p, "w", encoding="utf-8").write(s)
    print(p, "updated.")

p = "AdminApp.jsx"
s = open(p, encoding="utf-8").read()
if "market_show_cats" in s:
    print(p, "already done.")
else:
    a = '  ["Rows below the banner", [\n'
    if s.count(a) != 1: sys.exit("Could not find the rows group in AdminApp.jsx. Apply the banner page patches first. Nothing changed.")
    sw = ''.join('    ["%s", "%s", "select", "yes", [["yes", "Show"], ["no", "Hide"]]],\n' % (k, l) for k, l in (
        ("market_show_cats", "Categories row (Shop by category)"),
        ("market_show_products", "Products row (Featured products)"),
        ("market_show_vendors", "Vendors row (Vendors to know)")))
    s = s.replace(a, a + sw)
    shutil.copy(p, p + ".bak-rows")
    open(p, "w", encoding="utf-8").write(s)
    print(p, "updated.")
