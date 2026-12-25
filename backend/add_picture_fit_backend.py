"""Adds 'picture fit' for the Marketplace banner. Run from the backend folder. Safe to run twice."""
import shutil, sys
p = "src/content/content.config.ts"
s = open(p, encoding="utf-8").read()
if "market_img_fit" in s:
    print("Already applied - nothing to do.")
else:
    k = "  market_img_size: '"
    i = s.find(k)
    if i < 0: sys.exit("Could not find market_img_size in content.config.ts. Apply banner-picture-position.zip (backend) first. Nothing changed.")
    j = s.find("\n", i) + 1
    shutil.copy(p, p + ".bak-picfit")
    open(p, "w", encoding="utf-8").write(s[:j] + "  market_img_fit: 'Home Marketplace banner – picture fit',\n" + s[j:])
    print("content.config.ts updated. Restart the backend.")
