#!/usr/bin/env python3
"""Marketplace banner: choose if the picture is on the left or right, and how big it is.
Run from frontend/src. Safe to run twice (.bak-picopts)."""
import shutil, sys

def edit(p, pairs, marker):
    s = open(p, encoding="utf-8").read()
    if marker in s:
        print(p, "already done."); return
    for a, b in pairs:
        if s.count(a) != 1: sys.exit("Could not find this in %s (or it appears twice): %s\nNothing changed." % (p, a[:70]))
        s = s.replace(a, b)
    shutil.copy(p, p + ".bak-picopts")
    open(p, "w", encoding="utf-8").write(s)
    print(p, "updated.")

edit("HomeMarketplace.jsx", [
    ("function Banner({ title, text, categories, shopText, sellText, shopUrl, sellUrl, images }) {",
     "function Banner({ title, text, categories, shopText, sellText, shopUrl, sellUrl, images, imageSide, imageSize }) {"),
    ('    <section className="hm-banner">\n', '    <section className={`hm-banner ${imageSide === "left" ? "pic-left" : ""}`}>\n'),
    ('<div className="hm-arches n1" aria-hidden="true">', '<div className={`hm-arches n1 size-${["small", "large"].includes(imageSize) ? imageSize : "medium"}`} aria-hidden="true">'),
    ('        images={[settings?.market_img1, settings?.market_img2, settings?.market_img3]}\n',
     '        images={[settings?.market_img1, settings?.market_img2, settings?.market_img3]}\n        imageSide={settings?.market_img_side}\n        imageSize={settings?.market_img_size}\n'),
], "imageSide")

p = "HomeMarketplace.css"
css = open(p, encoding="utf-8").read()
if ".pic-left" in css:
    print(p, "already done.")
else:
    shutil.copy(p, p + ".bak-picopts")
    css += """
/* banner picture: left or right, and three sizes */
.hm-banner.pic-left { grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr); }
.hm-banner.pic-left .hm-arches { order: -1; }
.hm-arches.n1.size-small .hm-arch { width: clamp(120px, 14vw, 200px); height: 90%; }
.hm-arches.n1.size-large { height: clamp(300px, 32vw, 430px); }
.hm-arches.n1.size-large .hm-arch { width: clamp(220px, 28vw, 400px); height: 100%; }
@media (max-width: 800px) {
  .hm-banner.pic-left { grid-template-columns: 1fr; }
  .hm-banner.pic-left .hm-arches { order: 0; }
  .hm-arches.n1.size-large { height: 260px; }
}
"""
    open(p, "w", encoding="utf-8").write(css)
    print(p, "updated.")

edit("AdminApp.jsx", [
    ('    ["market_img1", "Picture", "image", ""],\n',
     '    ["market_img1", "Picture", "image", ""],\n    ["market_img_side", "Picture position", "select", "right", [["right", "Right of the text"], ["left", "Left of the text"]]],\n    ["market_img_size", "Picture size", "select", "medium", [["small", "Small"], ["medium", "Medium"], ["large", "Large"]]],\n'),
    ("{fields.map(([k, label, kind, def]) => (", "{fields.map(([k, label, kind, def, opts]) => ("),
    ('                  ) : kind === "textarea" ? (',
     '                  ) : kind === "select" ? (\n                    <select value={values[k] || def} onChange={(e) => setValues({ ...values, [k]: e.target.value })}>\n                      {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}\n                    </select>\n                  ) : kind === "textarea" ? ('),
], "Picture position")
