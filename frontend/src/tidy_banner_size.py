#!/usr/bin/env python3
"""Banner size box: shown AFTER the banner list / banner form, without the explanation and hint lines.
Run from frontend/src. Safe to run twice (.bak-tidy)."""
import re, shutil, sys
p = "AdminApp.jsx"
s = open(p, encoding="utf-8").read()
if "function HeroSizePanel" not in s:
    sys.exit("Run add_banner_size_panel.py first. Nothing changed.")
n = s
pairs = [
 ('<>{s.path === "banners" && <HeroSizePanel />}<Manager key={s.path} cfg={s} /></>', '<><Manager key={s.path} cfg={s} />{s.path === "banners" && <HeroSizePanel />}</>'),
 ('<>{c.path === "banners" && <HeroSizePanel />}<ItemPage key={`${c.path}-new`} cfg={c} /></>', '<><ItemPage key={`${c.path}-new`} cfg={c} />{c.path === "banners" && <HeroSizePanel />}</>'),
 ('<>{c.path === "banners" && <HeroSizePanel />}<ItemPage key={`${c.path}-edit`} cfg={c} /></>', '<><ItemPage key={`${c.path}-edit`} cfg={c} />{c.path === "banners" && <HeroSizePanel />}</>'),
]
for a, b in pairs:
    if a in n: n = n.replace(a, b)
n = re.sub(r'\n      <p className="ad-sub">Height and width of the banner at the top of the home page\.[^\n]*</p>', "", n)
n = n.replace("\n          {s.help && <small>{s.help}</small>}", "")
n = n.replace('<div className="ad-panel" style={{ marginBottom: 18 }}>\n      <h2 className="ad-h2">Banner size</h2>', '<div className="ad-panel" style={{ marginTop: 18 }}>\n      <h2 className="ad-h2">Banner size</h2>')
if n == s:
    print("already done"); sys.exit()
shutil.copy(p, p + ".bak-tidy")
open(p, "w", encoding="utf-8").write(n)
print("updated", p)
