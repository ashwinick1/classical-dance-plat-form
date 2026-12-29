#!/usr/bin/env python3
"""Marketplace: clicking a category opens its own page with all the products in that category.
Run from frontend/src AFTER copying the new Shop.jsx and Shop.css here. Safe to run twice (.bak-catpage)."""
import shutil, sys

def patch(p, pairs, marker, required=True):
    try:
        s = open(p, encoding="utf-8").read()
    except FileNotFoundError:
        print(p, "not found - skipped."); return
    if marker in s:
        print(p, "already done."); return
    for a, b in pairs:
        if s.count(a) != 1:
            if required: sys.exit("Could not find this in %s (or it appears twice):\n  %s\nNothing changed in this file. Send me a screenshot of this message." % (p, a.strip()[:110]))
            print(p, "- one place was not found, skipped:", a.strip()[:60]); return
        s = s.replace(a, b)
    shutil.copy(p, p + ".bak-catpage")
    open(p, "w", encoding="utf-8").write(s)
    print(p, "updated.")

patch("MarketplacePage.jsx", [
    ('''    <button
      type="button"
      className={`mp-cat ${active ? "active" : ""}`}
      onClick={() => onSelect(item.id)}
      aria-pressed={active}
    >''', '''    <Link to={`/marketplace/category/${item.id}`} className={`mp-cat ${active ? "active" : ""}`}>'''),
    ('''        <ChevronRight size={16} />
      </span>
    </button>''', '''        <ChevronRight size={16} />
      </span>
    </Link>'''),
], "/marketplace/category/")

patch("HomeMarketplace.jsx", [
    ("to={`/marketplace?category=${c.id}`}", "to={`/marketplace/category/${c.id}`}"),
], "/marketplace/category/", required=False)

patch("App.jsx", [
    ('import { CartPage, CheckoutPage, MyOrdersPage, ProductPage, WishlistPage } from "./Shop";',
     'import { CartPage, CheckoutPage, MyOrdersPage, ProductPage, WishlistPage, CategoryPage } from "./Shop";'),
    ('        <Route path="/marketplace/product/:id" element={<ProductPage />} />\n',
     '        <Route path="/marketplace/product/:id" element={<ProductPage />} />\n        <Route path="/marketplace/category/:id" element={<CategoryPage />} />\n'),
], "CategoryPage")
print("Done. Restart the frontend and refresh with Ctrl+Shift+R.")
