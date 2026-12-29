#!/usr/bin/env python3
"""Marketplace: product cards no longer show 'Add to cart'. Clicking a product opens its own page
(picture, price, description, quantity, Add to cart, Buy now).
Run from frontend/src AFTER copying the new Shop.jsx and Shop.css here. Safe to run twice (.bak-prodpage)."""
import shutil, sys

def patch(p, pairs, marker):
    s = open(p, encoding="utf-8").read()
    if marker in s:
        print(p, "already done."); return
    for a, b in pairs:
        if s.count(a) != 1:
            sys.exit("Could not find this in %s (or it appears twice):\n  %s\nNothing changed in this file. Send me a screenshot of this message." % (p, a.strip()[:110]))
        s = s.replace(a, b)
    shutil.copy(p, p + ".bak-prodpage")
    open(p, "w", encoding="utf-8").write(s)
    print(p, "updated.")

patch("MarketplacePage.jsx", [
    ('import { AddToCart } from "./Shop";\n', ''),
    ('        {product.price > 0 && <AddToCart product={product} />}\n', ''),
    ('{product.imageUrl && <img src={product.imageUrl} alt={product.name} loading="lazy" />}',
     '{product.imageUrl && <Link to={`/marketplace/product/${product.id}`}><img src={product.imageUrl} alt={product.name} loading="lazy" /></Link>}'),
    ('<h3>{product.name}</h3>', '<h3><Link to={`/marketplace/product/${product.id}`}>{product.name}</Link></h3>'),
], "/marketplace/product/")

patch("App.jsx", [
    ('import { CartPage, CheckoutPage, MyOrdersPage, CartFab } from "./Shop";', 'import { CartPage, CheckoutPage, MyOrdersPage, CartFab, ProductPage } from "./Shop";'),
    ('        <Route path="/cart" element={<CartPage />} />\n',
     '        <Route path="/marketplace/product/:id" element={<ProductPage />} />\n        <Route path="/cart" element={<CartPage />} />\n'),
], "ProductPage")
print("Done. Restart the frontend and refresh with Ctrl+Shift+R.")
