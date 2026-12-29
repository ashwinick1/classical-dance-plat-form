#!/usr/bin/env python3
"""Home page header: the profile button opens My Account (instead of logging out).
Run from frontend/src. Safe to run twice (.bak-hh)."""
import shutil, sys
p = "App.jsx"
s = open(p, encoding="utf-8").read()
if 'navigate("/account")' in s:
    print("Already done."); sys.exit()
old = '''<button type="button" className="nav-login" onClick={() => { closeMenu(); logout(); }}>
            <span className="nav-login-icon"><UserRound size={18} /></span>
            <span className="nav-login-text">{user.name.split(" ")[0]} · Log out</span>'''
new = '''<button type="button" className="nav-login" onClick={() => { closeMenu(); navigate("/account"); }}>
            <span className="nav-login-icon"><UserRound size={18} /></span>
            <span className="nav-login-text">{user.name.split(" ")[0]}</span>'''
if s.count(old) != 1:
    sys.exit("Could not find the home header profile button in App.jsx. Nothing changed. Send me a screenshot of this message.")
shutil.copy(p, p + ".bak-hh")
open(p, "w", encoding="utf-8").write(s.replace(old, new))
print("App.jsx updated. Refresh with Ctrl+Shift+R.")
