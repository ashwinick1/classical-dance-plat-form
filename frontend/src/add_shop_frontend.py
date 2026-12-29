#!/usr/bin/env python3
"""Shop: cart, checkout, my orders, admin Orders, vendor Orders.
Run from frontend/src. Safe to run twice (.bak-shop)."""
import shutil, sys

def patch(p, pairs, marker):
    s = open(p, encoding="utf-8").read()
    if marker in s:
        print(p, "already done."); return
    for a, b in pairs:
        if s.count(a) != 1:
            sys.exit("Could not find this in %s (or it appears twice):\n  %s\nNothing changed in this file. Send me a screenshot of this message." % (p, a.strip()[:100]))
        s = s.replace(a, b)
    shutil.copy(p, p + ".bak-shop")
    open(p, "w", encoding="utf-8").write(s)
    print(p, "updated.")

patch("App.jsx", [
    ('import MarketplacePage from "./MarketplacePage";\n',
     'import MarketplacePage from "./MarketplacePage";\nimport { CartPage, CheckoutPage, MyOrdersPage, CartFab } from "./Shop";\n'),
    ("      <ScrollToTop />\n", "      <ScrollToTop />\n      <CartFab />\n"),
    ('        <Route path="/marketplace" element={<MarketplacePage />} />\n',
     '        <Route path="/marketplace" element={<MarketplacePage />} />\n'
     '        <Route path="/cart" element={<CartPage />} />\n'
     '        <Route path="/checkout" element={<CheckoutPage />} />\n'
     '        <Route path="/my-orders" element={<MyOrdersPage />} />\n'),
], "CartFab")

patch("MarketplacePage.jsx", [
    ('import { api } from "./api";\n', 'import { api } from "./api";\nimport { AddToCart } from "./Shop";\n'),
    ('          {product.price != null && <span className="mp-price">{rupees(product.price)}</span>}\n        </div>\n',
     '          {product.price != null && <span className="mp-price">{rupees(product.price)}</span>}\n        </div>\n'
     '        {product.price > 0 && <AddToCart product={product} />}\n'),
], "AddToCart")

patch("AdminApp.jsx", [
    ('import React from "react";\n', 'import React from "react";\nimport { AdminOrders } from "./Shop";\n'),
    ('          <NavLink to="/admin/headings">Section headings</NavLink>\n',
     '          <NavLink to="/admin/orders" end>Orders (shop)</NavLink>\n          <NavLink to="/admin/headings">Section headings</NavLink>\n'),
    ('        <Route path="artist-requests" element={<ArtistRequests />} />\n',
     '        <Route path="artist-requests" element={<ArtistRequests />} />\n        <Route path="orders" element={<AdminOrders />} />\n'),
], "AdminOrders")

patch("VendorDashboard.jsx", [
    ('import { useAuth } from "./AuthContext";\n', 'import { useAuth } from "./AuthContext";\nimport { VendorOrders } from "./Shop";\n'),
    ('          <NavLink to="/dashboard/shop"><Store size={18} /> My shop</NavLink>\n',
     '          <NavLink to="/dashboard/orders"><ShoppingBag size={18} /> Orders</NavLink>\n          <NavLink to="/dashboard/shop"><Store size={18} /> My shop</NavLink>\n'),
    ('            <Route path="shop" element={<Shop />} />\n',
     '            <Route path="shop" element={<Shop />} />\n            <Route path="orders" element={<VendorOrders />} />\n'),
], "VendorOrders")
print("Done. Restart the frontend and refresh with Ctrl+Shift+R.")
