#!/usr/bin/env python3
"""Puts the Marketplace block on the home page (frontend/src/App.jsx).
Run once, from frontend/src:   python3 add_home_marketplace.py     (safe to run twice)"""
import re, sys
p = "App.jsx"
s = open(p, encoding="utf-8").read()
if "HomeMarketplace" in s:
    print("Already added - nothing to do."); sys.exit(0)

# 1) import
m = re.search(r'^import MarketplacePage from "\./MarketplacePage";\n', s, re.M)
if not m:
    sys.exit("Could not find the MarketplacePage import in App.jsx")
s = s[: m.end()] + 'import HomeMarketplace from "./HomeMarketplace";\n' + s[m.end():]

# 2) show it right after the quick links
m = re.search(r'^([ \t]*)<QuickLinks [^\n]*/>\n', s, re.M)
if not m:
    sys.exit("Could not find <QuickLinks ... /> in App.jsx")
s = s[: m.end()] + m.group(1) + '<HomeMarketplace market={content.market} settings={content.settings} />\n' + s[m.end():]

open(p, "w", encoding="utf-8").write(s)
print("Done. The Marketplace block now shows on the home page, under the quick links.")
