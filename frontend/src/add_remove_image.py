#!/usr/bin/env python3
"""Admin image fields: adds a 'Remove image' button next to 'Change image'.
Run from frontend/src. Safe to run twice (.bak-rmimg)."""
import shutil, sys
p = "AdminApp.jsx"
s = open(p, encoding="utf-8").read()
if "Remove image" in s:
    print("already done."); sys.exit()
a = '''          aria-label="Image address"
        />
'''
if s.count(a) != 1: sys.exit("Could not find the image field in AdminApp.jsx. Nothing changed.")
b = a + '''        {value && !busy && (
          <button type="button" className="ad-btn small" style={{ color: "#b3261e", borderColor: "#b3261e", alignSelf: "flex-start" }} onClick={() => { setError(""); onChange(""); }}>
            Remove image
          </button>
        )}
'''
shutil.copy(p, p + ".bak-rmimg")
open(p, "w", encoding="utf-8").write(s.replace(a, b))
print("updated", p)
