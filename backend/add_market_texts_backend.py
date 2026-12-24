"""Makes more Home Marketplace texts editable in Admin > Section headings. Run from the backend folder. Safe to run twice."""
import shutil, sys
p = "src/content/content.config.ts"
s = open(p, encoding="utf-8").read()
if "market_btn_shop" in s:
    print("Already applied - nothing to do.")
else:
    anchor = "  market_text: 'Home Marketplace banner – text',\n"
    if s.count(anchor) != 1: sys.exit("Could not find market_text in content.config.ts. Nothing changed.")
    add = """  market_btn_shop: 'Home Marketplace banner – shop button text',
  market_btn_sell: 'Home Marketplace banner – sell button text',
  market_cats_title: 'Home Marketplace – categories heading',
  market_cats_link: 'Home Marketplace – categories link text',
  market_products_title: 'Home Marketplace – products heading',
  market_products_link: 'Home Marketplace – products link text',
  market_vendors_title: 'Home Marketplace – vendors heading',
  market_vendors_link: 'Home Marketplace – vendors link text',
"""
    shutil.copy(p, p + ".bak-mtexts")
    open(p, "w", encoding="utf-8").write(s.replace(anchor, anchor + add))
    print("content.config.ts updated.")
