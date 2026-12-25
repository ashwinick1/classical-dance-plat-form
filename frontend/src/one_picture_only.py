#!/usr/bin/env python3
"""Marketplace banner: exactly ONE optional picture (no three category arches), with a 'Remove picture' button.
Run from frontend/src. Safe to run twice (.bak-onepic)."""
import re, shutil, sys

p = "HomeMarketplace.jsx"
s = open(p, encoding="utf-8").read()
if "const pictures = custom.slice(0, 1);" in s:
    print("HomeMarketplace.jsx already done.")
else:
    a = "  const pictures = custom.length ? custom : categories.filter((c) => c.imageUrl).slice(0, 3);\n"
    if s.count(a) != 1: sys.exit("Could not find the pictures line in HomeMarketplace.jsx. Apply fix_market_banner.py first. Nothing changed.")
    s = s.replace(a, "  const pictures = custom.slice(0, 1);\n")
    pat = re.compile(r'      <div className=\{`hm-arches n\$\{pictures\.length\}`\} aria-hidden="true">.*?\n      </div>\n    </section>', re.S)
    new = '''      {pictures.length > 0 && (
        <div className="hm-arches n1" aria-hidden="true">
          <span className="hm-arch">
            <img src={pictures[0].imageUrl} alt="" loading="lazy" />
          </span>
        </div>
      )}
    </section>'''
    s, n = pat.subn(lambda m: new, s, count=1)
    if n != 1: sys.exit("Could not find the arches block in HomeMarketplace.jsx. Nothing changed.")
    shutil.copy(p, p + ".bak-onepic")
    open(p, "w", encoding="utf-8").write(s)
    print("HomeMarketplace.jsx updated.")

p = "AdminApp.jsx"
s = open(p, encoding="utf-8").read()
if "Remove picture" in s:
    print("AdminApp.jsx already done.")
else:
    a = '<ImageField value={values[k] || ""} onChange={(v) => setValues({ ...values, [k]: v })} />'
    if s.count(a) != 1: sys.exit("Could not find the picture box in AdminApp.jsx. Apply single_banner_picture.py first. Nothing changed.")
    s = s.replace(a, '''<>
                      <ImageField value={values[k] || ""} onChange={(v) => setValues({ ...values, [k]: v })} />
                      {values[k] && <button type="button" className="ad-btn small danger" style={{ marginTop: 8 }} onClick={() => setValues({ ...values, [k]: "" })}>Remove picture</button>}
                    </>''')
    b = "Leave it empty to show your Marketplace category pictures instead."
    if b in s:
        s = s.replace(b, "Leave it empty to show no picture. Remove it with the button, then click Save banner.")
    shutil.copy(p, p + ".bak-onepic")
    open(p, "w", encoding="utf-8").write(s)
    print("AdminApp.jsx updated.")
