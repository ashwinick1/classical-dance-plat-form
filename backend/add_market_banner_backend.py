"""Makes the Home Marketplace banner pictures and button links editable (Admin > Section headings).
Run from the backend folder. Safe to run twice."""
import shutil, sys
p = "src/content/content.config.ts"
s = open(p, encoding="utf-8").read()
if "market_img1" in s:
    print("Already applied - nothing to do.")
else:
    anchor = "  market_text: 'Home Marketplace banner – text',\n"
    if s.count(anchor) != 1: sys.exit("Could not find market_text in content.config.ts. Nothing changed.")
    add = """  market_btn_shop_url: 'Home Marketplace banner – shop button link',
  market_btn_sell_url: 'Home Marketplace banner – sell button link',
  market_img1: 'Home Marketplace banner – picture 1 (left)',
  market_img2: 'Home Marketplace banner – picture 2 (middle)',
  market_img3: 'Home Marketplace banner – picture 3 (right)',
"""
    shutil.copy(p, p + ".bak-mbanner")
    open(p, "w", encoding="utf-8").write(s.replace(anchor, anchor + add))
    print("content.config.ts updated.")
