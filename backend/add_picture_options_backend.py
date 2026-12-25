"""Adds 'picture side' and 'picture size' for the Marketplace banner. Run from the backend folder. Safe to run twice."""
import shutil, sys
p = "src/content/content.config.ts"
s = open(p, encoding="utf-8").read()
if "market_img_side" in s:
    print("Already applied - nothing to do.")
else:
    import re
    m = re.search(r"  market_img1: '[^\n]*',\n", s)
    if not m: sys.exit("Could not find market_img1 in content.config.ts. Apply market-banner.zip (backend) first. Nothing changed.")
    add = "  market_img_side: 'Home Marketplace banner – picture side',\n  market_img_size: 'Home Marketplace banner – picture size',\n"
    shutil.copy(p, p + ".bak-picopts")
    open(p, "w", encoding="utf-8").write(s[:m.end()] + add + s[m.end():])
    print("content.config.ts updated.")
