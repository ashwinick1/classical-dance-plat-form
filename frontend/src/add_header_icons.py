#!/usr/bin/env python3
"""Header: Wishlist and Cart icons (with counts) at the top. Wishlist page. The floating cart button is removed.
Run from frontend/src AFTER copying ShopStore.jsx, Shop.jsx and Shop.css here. Safe to run twice (.bak-hdr)."""
import shutil, sys

def patch(p, pairs, marker):
    s = open(p, encoding="utf-8").read()
    if marker in s:
        print(p, "already done."); return
    for a, b in pairs:
        if s.count(a) != 1:
            sys.exit("Could not find this in %s (or it appears twice):\n  %s\nNothing changed in this file. Send me a screenshot of this message." % (p, a.strip()[:110]))
        s = s.replace(a, b)
    shutil.copy(p, p + ".bak-hdr")
    open(p, "w", encoding="utf-8").write(s)
    print(p, "updated.")

patch("SharedLayout.jsx", [
    ('          <button type="button" aria-label="Search"><Search size={20} /></button>\n',
     '          <HeaderShopIcons />\n          <button type="button" aria-label="Search"><Search size={20} /></button>\n'),
    ('import React from "react";\n', 'import React from "react";\nimport { HeaderShopIcons } from "./ShopStore";\n'),
], "HeaderShopIcons")

patch("App.jsx", [
    ("      <CartFab />\n", ""),
    ('import { CartPage, CheckoutPage, MyOrdersPage, CartFab, ProductPage } from "./Shop";',
     'import { CartPage, CheckoutPage, MyOrdersPage, ProductPage, WishlistPage } from "./Shop";'),
    ('        <Route path="/cart" element={<CartPage />} />\n',
     '        <Route path="/cart" element={<CartPage />} />\n        <Route path="/wishlist" element={<WishlistPage />} />\n'),
], "WishlistPage")

patch("MarketplacePage.jsx", [
    ('import { api } from "./api";\n', 'import { api } from "./api";\nimport { useWishlist } from "./ShopStore";\n'),
    ("  const [liked, setLiked] = React.useState([]);\n", "  const wishlist = useWishlist();\n  const liked = wishlist.ids;\n"),
    ("  const toggleLike = (id) =>\n    setLiked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));\n",
     "  const toggleLike = (id) => wishlist.toggle(id);\n"),
], "useWishlist")
print("Done. Restart the frontend and refresh with Ctrl+Shift+R.")
