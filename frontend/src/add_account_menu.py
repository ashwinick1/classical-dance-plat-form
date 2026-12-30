#!/usr/bin/env python3
"""Makes the My Account menu editable: Admin > Account menu.
Run from frontend/src AFTER copying Account.jsx, Account.css and AccountMenuAdmin.jsx here. Safe to run twice (.bak-accmenu)."""
import re, shutil, sys
p = "AdminApp.jsx"
s = open(p, encoding="utf-8").read()
if "AccountMenuManager" in s:
    print("AdminApp.jsx already done."); sys.exit()
# 1. import
if 'import React from "react";\n' not in s:
    sys.exit("Could not find the React import in AdminApp.jsx. Nothing changed.")
s = s.replace('import React from "react";\n', 'import React from "react";\nimport { AccountMenuManager, AccountMenuForm } from "./AccountMenuAdmin";\n', 1)
# 2. sidebar link: after the Menu link, else after Website settings, else before Section headings
link = '          <NavLink to="/admin/account-menu">Account menu</NavLink>\n'
m = (re.search(r'[ \t]*<NavLink to="/admin/menu"[^\n]*</NavLink>\n', s)
     or re.search(r'[ \t]*<NavLink to="/admin/website-settings"[^\n]*</NavLink>\n', s))
if not m:
    sys.exit("Could not find the sidebar links in AdminApp.jsx. Nothing changed. Send me a screenshot of this message.")
s = s[:m.end()] + link + s[m.end():]
# 3. routes
routes = ('        <Route path="account-menu" element={<AccountMenuManager />} />\n'
          '        <Route path="account-menu/new" element={<AccountMenuForm />} />\n'
          '        <Route path="account-menu/:id" element={<AccountMenuForm />} />\n')
m = re.search(r'[ \t]*<Route path="website-settings".*\n', s)
if not m:
    sys.exit("Could not find the admin routes in AdminApp.jsx. Nothing changed. Send me a screenshot of this message.")
s = s[:m.end()] + routes + s[m.end():]
shutil.copy(p, p + ".bak-accmenu")
open(p, "w", encoding="utf-8").write(s)
print("AdminApp.jsx updated. Refresh with Ctrl+Shift+R.")
