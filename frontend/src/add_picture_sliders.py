#!/usr/bin/env python3
"""Marketplace banner: picture height and maximum width sliders (like the logo size), no crop, no border.
Run from frontend/src. Safe to run twice (.bak-picsliders)."""
import re, shutil, sys

# ---- HomeMarketplace.jsx
p = "HomeMarketplace.jsx"
s = open(p, encoding="utf-8").read()
if "imageHeight" in s:
    print(p, "already done.")
else:
    n = s
    # 1. Banner props
    m = re.search(r"imageSize(, imageFit)? \}\) \{", n)
    if not m: sys.exit("Could not find the Banner props (imageSize) in %s. Apply banner-picture-position.zip first. Nothing changed." % p)
    n = n[:m.start()] + "imageSize" + (m.group(1) or "") + ", imageHeight, imageWidth }) {" + n[m.end():]
    # 2. class + css variables on the picture box
    i = n.find("hm-arches n1 ")
    if i < 0: sys.exit("Could not find the picture box (hm-arches n1) in %s. Nothing changed." % p)
    n = n[:i] + 'hm-arches n1 ${imageHeight || imageWidth ? "pic-custom" : ""} ' + n[i + len("hm-arches n1 "):]
    k = n.find('aria-hidden="true"', i)
    if k < 0: sys.exit("Could not find the end of the picture box in %s. Nothing changed." % p)
    style = 'style={{ "--pic-h": `${Math.min(700, Math.max(80, Number(imageHeight) || 320))}px`, "--pic-w": `${Math.min(800, Math.max(80, Number(imageWidth) || 400))}px` }} '
    n = n[:k] + style + n[k:]
    # 3. pass the settings
    a = "        imageSize={settings?.market_img_size}\n"
    if n.count(a) != 1: sys.exit("Could not find imageSize={settings?.market_img_size} in %s. Nothing changed." % p)
    n = n.replace(a, a + "        imageHeight={settings?.market_img_height}\n        imageWidth={settings?.market_img_width}\n")
    shutil.copy(p, p + ".bak-picsliders")
    open(p, "w", encoding="utf-8").write(n)
    print(p, "updated.")

# ---- HomeMarketplace.css
p = "HomeMarketplace.css"
c = open(p, encoding="utf-8").read()
if ".pic-custom" in c:
    print(p, "already done.")
else:
    shutil.copy(p, p + ".bak-picsliders")
    c += """
/* banner picture: your own height and maximum width, whole picture, no border */
.hm-arches.n1.pic-custom { height: auto; align-items: center; }
.hm-arches.n1.pic-custom .hm-arch { width: auto; height: auto; max-width: 100%; border: 0; border-radius: 16px; background: none; }
.hm-arches.n1.pic-custom.pic-custom .hm-arch img { width: auto; height: var(--pic-h); max-width: min(100%, var(--pic-w)); max-height: none; object-fit: contain; }
@media (max-width: 800px) {
  .hm-arches.n1.pic-custom.pic-custom .hm-arch img { height: auto; max-height: min(var(--pic-h), 320px); max-width: 100%; }
}
"""
    open(p, "w", encoding="utf-8").write(c)
    print(p, "updated.")

# ---- AdminApp.jsx
p = "AdminApp.jsx"
a = open(p, encoding="utf-8").read()
if "market_img_height" in a:
    print(p, "already done.")
else:
    n = re.sub(r'\n    \["market_img_size",[^\n]*', "", a)
    n = re.sub(r'\n    \["market_img_fit",[^\n]*', "", n)
    side = re.search(r'\n    \["market_img_side",[^\n]*', n)
    if not side: sys.exit("Could not find the Picture position row in %s. Apply banner-picture-position.zip first. Nothing changed." % p)
    rows = ('\n    ["market_img_height", "Picture height", "range", "320", { min: 120, max: 700, unit: "px" }],'
            '\n    ["market_img_width", "Picture maximum width", "range", "400", { min: 120, max: 800, unit: "px" }],')
    n = n[:side.end()] + rows + n[side.end():]
    anchor = ') : kind === "select" ? ('
    if n.count(anchor) != 1: sys.exit("Could not find the select box code in %s. Nothing changed." % p)
    rng = (') : kind === "range" ? (\n'
           '                    <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>\n'
           '                      <input type="range" min={opts.min} max={opts.max} value={Math.min(opts.max, Math.max(opts.min, Number(values[k]) || Number(def)))} onChange={(e) => setValues({ ...values, [k]: e.target.value })} aria-label={label} style={{ flex: "1 1 160px", minWidth: 120, accentColor: "#064b4b" }} />\n'
           '                      <input type="number" min={opts.min} max={opts.max} value={values[k] || ""} placeholder={def} onChange={(e) => setValues({ ...values, [k]: e.target.value })} style={{ width: 90 }} aria-label={label + " in " + opts.unit} />\n'
           '                      <span>{opts.unit}</span>\n'
           '                      {values[k] && <button type="button" className="ad-btn small" onClick={() => setValues({ ...values, [k]: "" })}>Automatic</button>}\n'
           '                    </div>\n'
           '                  ) : kind === "select" ? (')
    n = n.replace(anchor, rng)
    shutil.copy(p, p + ".bak-picsliders")
    open(p, "w", encoding="utf-8").write(n)
    print(p, "updated.")
