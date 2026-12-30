#!/usr/bin/env python3
"""Adds the ticket page route (/account/ticket/:id). Run from frontend/src AFTER copying Account.jsx and Account.css. Safe to run twice (.bak-tk)."""
import shutil, sys
p = "App.jsx"
s = open(p, encoding="utf-8").read()
if "TicketPage" in s:
    print("App.jsx already done."); sys.exit()
a = 'import { AccountPage } from "./Account";'
b = '<Route path="/account/:tab" element={<AccountPage />} />'
if s.count(a) != 1 or s.count(b) != 1:
    sys.exit("Could not find the account lines in App.jsx. Nothing changed. Send me a screenshot of this message.")
shutil.copy(p, p + ".bak-tk")
s = s.replace(a, 'import { AccountPage, TicketPage } from "./Account";').replace(b, b + '\n        <Route path="/account/ticket/:id" element={<TicketPage />} />')
open(p, "w", encoding="utf-8").write(s)
print("App.jsx updated. Refresh with Ctrl+Shift+R.")
