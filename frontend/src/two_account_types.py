#!/usr/bin/env python3
"""Sign-up page: only two account types, Visitor and Vendor. Run from frontend/src. Safe to run twice (.bak-2t)."""
import re, shutil, sys
p = "LoginPage.jsx"
s = open(p, encoding="utf-8").read()
if not re.search(r'key:\s*"(artist|academy|organizer)"', s):
    print("LoginPage.jsx already has only two account types.")
else:
    new = re.sub(r'  \{\n    key: "(?:artist|academy|organizer)",.*?\n  \},\n', "", s, flags=re.S)
    if re.search(r'key:\s*"(artist|academy|organizer)"', new):
        sys.exit("Could not remove the extra account types in LoginPage.jsx. Nothing changed. Send me a screenshot of this message.")
    new = new.replace('label: "Visitor / Student"', 'label: "Visitor"', 1)
    new = new.replace('text: "Browse, book events, buy and enquire"', 'text: "Browse, book events, buy, join and enquire"', 1)
    shutil.copy(p, p + ".bak-2t")
    open(p, "w", encoding="utf-8").write(new)
    print("LoginPage.jsx updated.")
c = "LoginPage.css"
t = open(c, encoding="utf-8").read()
old = ".lg-roles {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));"
if old in t:
    shutil.copy(c, c + ".bak-2t")
    open(c, "w", encoding="utf-8").write(t.replace(old, ".lg-roles {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));", 1))
    print("LoginPage.css updated.")
else:
    print("LoginPage.css: nothing to change (already two columns, or different layout).")
print("Done. Refresh with Ctrl+Shift+R.")
