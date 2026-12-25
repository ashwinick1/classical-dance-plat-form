#!/usr/bin/env python3
"""Marketplace banner: 'Picture fit' (show whole picture / fill the box) and no gold border.
Run from frontend/src. Safe to run twice (.bak-picfit)."""
import shutil, sys

def edit(p, pairs, marker):
    s = open(p, encoding="utf-8").read()
    if marker in s:
        print(p, "already done."); return
    for a, b in pairs:
        if s.count(a) != 1: sys.exit("Could not find this in %s (or it appears twice): %s\nNothing changed." % (p, a[:80]))
        s = s.replace(a, b)
    shutil.copy(p, p + ".bak-picfit")
    open(p, "w", encoding="utf-8").write(s)
    print(p, "updated.")

edit("HomeMarketplace.jsx", [
    ("images, imageSide, imageSize })", "images, imageSide, imageSize, imageFit })"),
    ('? imageSize : "medium"}`}', '? imageSize : "medium"} fit-${imageFit === "crop" ? "crop" : "whole"}`}'),
    ("        imageSize={settings?.market_img_size}\n", "        imageSize={settings?.market_img_size}\n        imageFit={settings?.market_img_fit}\n"),
], "imageFit")

p = "HomeMarketplace.css"
css = open(p, encoding="utf-8").read()
if ".fit-whole" in css:
    print(p, "already done.")
else:
    shutil.copy(p, p + ".bak-picfit")
    css += """
/* banner picture: no border, show the whole picture or fill the box */
.hm-arches.n1 .hm-arch { border: 0; border-radius: 16px; background: none; }
.hm-arches.n1.fit-whole { height: auto; align-items: center; }
.hm-arches.n1.fit-whole .hm-arch { width: auto; height: auto; max-width: 100%; }
.hm-arches.n1.fit-whole .hm-arch img { width: auto; height: auto; max-width: 100%; max-height: 320px; object-fit: contain; }
.hm-arches.n1.fit-whole.size-small .hm-arch img { max-height: 220px; }
.hm-arches.n1.fit-whole.size-large .hm-arch img { max-height: 460px; }
@media (max-width: 800px) {
  .hm-arches.n1.fit-whole .hm-arch img,
  .hm-arches.n1.fit-whole.size-large .hm-arch img { max-height: 280px; }
}
"""
    open(p, "w", encoding="utf-8").write(css)
    print(p, "updated.")

edit("AdminApp.jsx", [
    ('    ["market_img_size", "Picture size", "select", "medium", [["small", "Small"], ["medium", "Medium"], ["large", "Large"]]],\n',
     '    ["market_img_size", "Picture size", "select", "medium", [["small", "Small"], ["medium", "Medium"], ["large", "Large"]]],\n    ["market_img_fit", "Picture fit", "select", "whole", [["whole", "Show the whole picture (nothing cut off)"], ["crop", "Fill the box (edges may be cut)"]]],\n'),
], "market_img_fit")
