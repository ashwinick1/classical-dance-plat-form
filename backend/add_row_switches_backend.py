"""Adds on/off switches for the Marketplace rows on the home page. Run from the backend folder. Safe to run twice."""
import re, shutil, sys
p = "src/content/content.config.ts"
s = open(p, encoding="utf-8").read()
if "market_show_cats" in s:
    print("Already applied - nothing to do.")
else:
    m = re.search(r"  market_img1: '[^\n]*',\n", s)
    if not m: sys.exit("Could not find market_img1 in content.config.ts. Apply market-banner.zip (backend) first. Nothing changed.")
    add = "  market_show_cats: 'Home Marketplace – show the categories row',\n  market_show_products: 'Home Marketplace – show the products row',\n  market_show_vendors: 'Home Marketplace – show the vendors row',\n"
    shutil.copy(p, p + ".bak-rows")
    open(p, "w", encoding="utf-8").write(s[:m.end()] + add + s[m.end():])
    print("content.config.ts updated.")
