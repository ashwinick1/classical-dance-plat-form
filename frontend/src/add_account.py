#!/usr/bin/env python3
"""Profile icon opens My Account (profile, event bookings, registrations, orders, wishlist).
Run from frontend/src AFTER copying Account.jsx and Account.css here. Safe to run twice (.bak-acc)."""
import re, shutil, sys

def patch(p, pairs, marker):
    s = open(p, encoding="utf-8").read()
    if marker in s:
        print(p, "already done."); return
    for a, b in pairs:
        if s.count(a) != 1:
            sys.exit("Could not find this in %s (or it appears twice):\n  %s\nNothing changed in this file. Send me a screenshot of this message." % (p, a.strip()[:110]))
        s = s.replace(a, b)
    shutil.copy(p, p + ".bak-acc")
    open(p, "w", encoding="utf-8").write(s)
    print(p, "updated.")

# header: the profile icon opens the account page (Log out moves into the account menu)
p = "SharedLayout.jsx"
s = open(p, encoding="utf-8").read()
if "/account" in s:
    print(p, "already done.")
else:
    m = re.search(r'<button type="button" className="ev-login" onClick=\{\(\) => \{ close\(\); logout\(\); navigate\("/"\); \}\}>\s*<span className="ev-login-icon"><UserRound size=\{20\} /></span>\s*\{user\.name\.split\(" "\)\[0\]\} · Log out\s*</button>', s)
    if not m:
        sys.exit("Could not find the logged-in profile button in SharedLayout.jsx. Nothing changed. Send me a screenshot of this message.")
    new = ('<button type="button" className="ev-login" onClick={() => { close(); navigate("/account"); }}>\n'
           '              <span className="ev-login-icon"><UserRound size={20} /></span>\n'
           '              {user.name.split(" ")[0]}\n'
           '            </button>')
    shutil.copy(p, p + ".bak-acc")
    open(p, "w", encoding="utf-8").write(s[:m.start()] + new + s[m.end():])
    print(p, "updated.")

patch("App.jsx", [
    ('        <Route path="/cart" element={<CartPage />} />\n',
     '        <Route path="/cart" element={<CartPage />} />\n        <Route path="/account" element={<AccountPage />} />\n        <Route path="/account/:tab" element={<AccountPage />} />\n'),
    ('import { CartPage,', 'import { AccountPage } from "./Account";\nimport { CartPage,'),
], "AccountPage")
print("Done. Refresh with Ctrl+Shift+R.")
