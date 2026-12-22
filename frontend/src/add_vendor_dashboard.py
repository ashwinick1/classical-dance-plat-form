#!/usr/bin/env python3
"""Adds the vendor dashboard route and the "My dashboard" header links.
Run once, from frontend/src:   python3 add_vendor_dashboard.py     (safe to run twice)"""
import re, sys

def read(p):
    return open(p, encoding="utf-8").read()

# ---- App.jsx: import + route + link in the home header
app = read("App.jsx")
if "VendorDashboard" not in app:
    m = re.search(r'^import HomeMarketplace from "\./HomeMarketplace";\n', app, re.M)
    if not m:
        sys.exit("Could not find the HomeMarketplace import in App.jsx. Add it first (add_home_marketplace.py).")
    app = app[: m.end()] + 'import VendorDashboard from "./VendorDashboard";\n' + app[m.end():]

    r = '<Route path="/marketplace" element={<MarketplacePage />} />'
    if app.count(r) != 1:
        sys.exit("Could not find the /marketplace route in App.jsx")
    app = app.replace(r, r + '\n        <Route path="/dashboard/*" element={<VendorDashboard />} />')

    link = '{user?.role === "ADMIN" && <Link to="/admin" onClick={closeMenu}>Admin Panel</Link>}'
    if app.count(link) != 1:
        sys.exit("Could not find the Admin Panel link in App.jsx")
    app = app.replace(link, link + '\n          {user?.role === "VENDOR" && <Link to="/dashboard" onClick={closeMenu}>My dashboard</Link>}')
    open("App.jsx", "w", encoding="utf-8").write(app)
    print("App.jsx updated.")
else:
    print("App.jsx already has the dashboard.")

# ---- SharedLayout.jsx: link in the other pages' header
sl = read("SharedLayout.jsx")
if "/dashboard" not in sl:
    anchor = '<Link className={cls("marketplace")} to="/marketplace" onClick={close}>Marketplace</Link>'
    if sl.count(anchor) != 1:
        sys.exit("Could not find the Marketplace link in SharedLayout.jsx")
    sl = sl.replace(anchor, anchor + '\n          {user?.role === "VENDOR" && <Link className={cls("dashboard")} to="/dashboard" onClick={close}>My dashboard</Link>}')
    open("SharedLayout.jsx", "w", encoding="utf-8").write(sl)
    print("SharedLayout.jsx updated.")
else:
    print("SharedLayout.jsx already has the dashboard link.")
print("Done.")
