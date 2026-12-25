# Keeps the Marketplace banner on the home page even when no rows are ticked.
# Run from frontend/src:  python3 make_home_strict.py
import shutil
p = "HomeMarketplace.jsx"
s = open(p, encoding="utf-8").read()
g = "  if (!categories.length && !products.length && !vendors.length) return null;\n"
if g not in s:
    print("already done (or different code) - nothing to change"); raise SystemExit
shutil.copy(p, p + ".bak-strict")
open(p, "w", encoding="utf-8").write(s.replace(g, ""))
print("updated", p)
