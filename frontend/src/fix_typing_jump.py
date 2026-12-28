#!/usr/bin/env python3
"""Admin forms: typing a letter no longer jumps the page up / loses the cursor.
Run from frontend/src. Safe to run twice (.bak-typing)."""
import shutil, sys
p = "AdminApp.jsx"
s = open(p, encoding="utf-8").read()
old = '''  const Wrap = asPage
    ? ({ children }) => <>{children}</>
    : ({ children }) => <div className="ad-modal" role="dialog" aria-modal="true">{children}</div>;
'''
if "AdModalWrap" in s:
    print("already done."); sys.exit()
if s.count(old) != 1:
    sys.exit("Could not find the form wrapper in AdminApp.jsx. Nothing changed.")
s = s.replace(old, "  const Wrap = asPage ? React.Fragment : AdModalWrap;\n")
anchor = "function EditForm("
if s.count(anchor) != 1: sys.exit("Could not find EditForm. Nothing changed.")
s = s.replace(anchor, 'function AdModalWrap({ children }) {\n  return <div className="ad-modal" role="dialog" aria-modal="true">{children}</div>;\n}\n\n' + anchor)
shutil.copy(p, p + ".bak-typing")
open(p, "w", encoding="utf-8").write(s)
print("updated", p)
