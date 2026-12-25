#!/usr/bin/env python3
"""Marketplace banner: a fixed Banner height for the whole section; the picture sizes stay separate
and can never make the section taller. Run from frontend/src AFTER add_picture_sliders.py and
fix_picture_size.py. Safe to run twice (.bak-bnh)."""
import re, shutil, sys

p = "HomeMarketplace.jsx"
s = open(p, encoding="utf-8").read()
if "bannerHeight" in s:
    print(p, "already done.")
else:
    n = s
    def sub1(a, b, what):
        global n
        if n.count(a) != 1: sys.exit("Could not find %s in %s. Run add_picture_sliders.py and fix_picture_size.py first. Nothing changed." % (what, p))
        n = n.replace(a, b)
    sub1("imageHeight, imageWidth }) {", "imageHeight, imageWidth, bannerHeight }) {", "the Banner props")
    sub1("  const __picH = Math.min(700, Math.max(80, Number(imageHeight) || 320));",
         "  const __picH0 = Math.min(700, Math.max(80, Number(imageHeight) || 320));\n"
         "  const __picH = bannerHeight ? Math.min(__picH0, Math.max(80, Number(bannerHeight) - 120)) : __picH0;", "the picture height line")
    sub1('imageHeight || imageWidth ? "pic-custom" : ""', 'imageHeight || imageWidth || bannerHeight ? "pic-custom" : ""', "the pic-custom class")
    m = re.search(r"<section className=\{`hm-banner ([^`]*)`\}>", n)
    if not m: sys.exit("Could not find the banner <section> in %s. Nothing changed." % p)
    n = n[:m.start()] + '<section className={`hm-banner ' + m.group(1) + ' ${bannerHeight ? "bn-fixed" : ""}`} style={bannerHeight ? { "--bn-h": `${Math.min(900, Math.max(200, Number(bannerHeight) || 380))}px` } : undefined}>' + n[m.end():]
    a = "        imageWidth={settings?.market_img_width}\n"
    sub1(a, a + "        bannerHeight={settings?.market_banner_height}\n", "imageWidth={settings?.market_img_width}")
    shutil.copy(p, p + ".bak-bnh")
    open(p, "w", encoding="utf-8").write(n)
    print(p, "updated.")

p = "HomeMarketplace.css"
c = open(p, encoding="utf-8").read()
if "/* bn-fixed */" in c:
    print(p, "already done.")
else:
    shutil.copy(p, p + ".bak-bnh")
    c += """
/* banner: fixed section height, picture sized separately inside it */ /* bn-fixed */
.hm-banner.bn-fixed { min-height: var(--bn-h); }
@media (max-width: 800px) { .hm-banner.bn-fixed { min-height: 0; } }
"""
    open(p, "w", encoding="utf-8").write(c)
    print(p, "updated.")

p = "AdminApp.jsx"
a = open(p, encoding="utf-8").read()
if "market_banner_height" in a:
    print(p, "already done.")
else:
    m = re.search(r'\n    \["market_btn_sell_url",[^\n]*', a)
    if not m: sys.exit("Could not find the Sell button link row in %s. Nothing changed." % p)
    row = '\n    ["market_banner_height", "Banner height (the whole section)", "range", "380", { min: 240, max: 700, unit: "px" }],'
    n = a[:m.end()] + row + a[m.end():]
    shutil.copy(p, p + ".bak-bnh")
    open(p, "w", encoding="utf-8").write(n)
    print(p, "updated.")
