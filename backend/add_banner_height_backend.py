"""Adds 'banner height' for the Marketplace banner. Run from the backend folder. Safe to run twice."""
import shutil, sys
p = "src/content/content.config.ts"
s = open(p, encoding="utf-8").read()
if "market_banner_height" in s:
    print("Already applied - nothing to do.")
else:
    i = -1
    for k in ("  market_img_width: '", "  market_img_size: '", "  market_img1: '"):
        i = s.find(k)
        if i >= 0: break
    if i < 0: sys.exit("Could not find market_img1 in content.config.ts. Apply the earlier banner backend patches first. Nothing changed.")
    j = s.find("\n", i) + 1
    shutil.copy(p, p + ".bak-bnh")
    open(p, "w", encoding="utf-8").write(s[:j] + "  market_banner_height: 'Home Marketplace banner – section height',\n" + s[j:])
    print("content.config.ts updated. Restart the backend.")
