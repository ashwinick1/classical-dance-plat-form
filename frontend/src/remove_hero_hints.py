#!/usr/bin/env python3
"""Website settings: removes the 'Empty = automatic height' hints under the Home banner sizes.
Run from frontend/src. Safe to run twice (.bak-hints)."""
import re, shutil, sys
p = "SiteTheme.jsx"
s = open(p, encoding="utf-8").read()
n = re.sub(r'(\{ key: "hero_[a-z_]+", label: "[^"]*", min: \d+, max: \d+, def: \d+, help: )"[^"]*"', r'\1""', s)
if n == s:
    print("already done (or nothing to change)"); sys.exit()
shutil.copy(p, p + ".bak-hints")
open(p, "w", encoding="utf-8").write(n)
print("updated", p)
