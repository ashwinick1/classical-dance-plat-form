#!/usr/bin/env python3
"""The name in the header opens a drop-down: My Account, My Orders / Products, My Wishlist, Vendor dashboard (vendors), Log out.
Run from frontend/src AFTER copying UserMenu.jsx and UserMenu.css here. Safe to run twice (.bak-um)."""
import re, shutil, sys

def patch(path, import_after, icon_size, text_class_from):
    s = open(path, encoding="utf-8").read()
    if "<UserMenu" in s:
        print(path, "already done."); return
    pat = re.compile(r'<button\b[^>]*?onClick=\{[^}]*?navigate\("/account"\)[^}]*?\}[^>]*>.*?</button>', re.S)
    hits = pat.findall(s)
    if len(hits) != 1:
        print("Could not find the profile button in %s (found %d). Nothing changed in this file." % (path, len(hits)))
        for m in re.finditer(r'navigate\("/account"\)', s):
            a = s.rfind("\n", 0, max(0, m.start() - 250)); b = s.find("\n", m.end() + 400)
            print("---- lines around it ----\n" + s[a:b])
        print("Send me a screenshot of the lines above."); sys.exit(1)
    block = hits[0]
    cls = re.search(r'className="([^"]+)"', block).group(1)
    icon = re.search(r'<span className="([^"]*icon[^"]*)"', block)
    txt = re.search(r'<span className="([^"]*text[^"]*)"', block)
    closer = re.search(r'(\w+)\(\);\s*navigate\("/account"\)', block)
    attrs = 'btnClass="%s"' % cls
    if icon: attrs += ' iconClass="%s"' % icon.group(1)
    if txt: attrs += ' textClass="%s"' % txt.group(1)
    attrs += ' iconSize={%d}' % icon_size
    if closer: attrs += ' onNavigate={%s}' % closer.group(1)
    s = s.replace(block, "<UserMenu %s />" % attrs, 1)
    anchor = re.search(r'^import [^\n]*from "react-router-dom";\n', s, re.M)
    if not anchor:
        sys.exit("Could not find the react-router-dom import in %s. Nothing changed." % path)
    s = s[:anchor.end()] + 'import UserMenu from "./UserMenu";\n' + s[anchor.end():]
    shutil.copy(path, path + ".bak-um")
    open(path, "w", encoding="utf-8").write(s)
    print(path, "updated.")

patch("App.jsx", None, 18, None)
patch("SharedLayout.jsx", None, 20, None)
print("Done. Refresh with Ctrl+Shift+R.")
