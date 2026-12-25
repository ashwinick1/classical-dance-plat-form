#!/usr/bin/env python3
"""Marketplace banner: the picture itself gets bigger when you raise Picture height / maximum width.
Run from frontend/src AFTER add_picture_sliders.py. Safe to run twice (.bak-picsize)."""
import re, shutil, sys

p = "HomeMarketplace.jsx"
s = open(p, encoding="utf-8").read()
if "__picR" in s:
    print(p, "already done.")
else:
    m = re.search(r'style=\{\{ "--pic-h":.*?\}\} ', s, re.S)
    if not m: sys.exit("Could not find the picture size code in %s. Run add_picture_sliders.py first. Nothing changed." % p)
    s = s[:m.start()] + 'style={{ "--pic-fw": `${__picW}px`, "--pic-h": `${__picH}px` }} ' + s[m.end():]
    sig = re.search(r"imageHeight, imageWidth \}\) \{", s)
    if not sig: sys.exit("Could not find the Banner props in %s. Nothing changed." % p)
    hook = '''
  const __picSrc = (images || []).map((x) => (typeof x === "string" ? x : x?.imageUrl)).filter(Boolean)[0];
  const [__picR, __setPicR] = __useState(0);
  __useEffect(() => {
    if (!__picSrc) { __setPicR(0); return; }
    const im = new Image();
    im.onload = () => __setPicR(im.naturalWidth && im.naturalHeight ? im.naturalWidth / im.naturalHeight : 0);
    im.src = __picSrc;
  }, [__picSrc]);
  const __picMaxW = Math.min(800, Math.max(80, Number(imageWidth) || 400));
  const __picH = Math.min(700, Math.max(80, Number(imageHeight) || 320));
  const __picW = __picR ? Math.round(Math.min(__picMaxW, __picH * __picR)) : __picMaxW;
'''
    s = s[:sig.end()] + hook + s[sig.end():]
    s = 'import { useState as __useState, useEffect as __useEffect } from "react";\n' + s
    shutil.copy(p, p + ".bak-picsize")
    open(p, "w", encoding="utf-8").write(s)
    print(p, "updated.")

p = "HomeMarketplace.css"
c = open(p, encoding="utf-8").read()
if "/* pic-fw */" in c:
    print(p, "already done.")
else:
    shutil.copy(p, p + ".bak-picsize")
    c += """
/* banner picture: the picture grows to your width / height, the text column gives way */ /* pic-fw */
.hm-banner:has(.hm-arches.pic-custom) { grid-template-columns: minmax(0, 1fr) auto; }
.hm-banner.pic-left:has(.hm-arches.pic-custom) { grid-template-columns: auto minmax(0, 1fr); }
.hm-arches.n1.pic-custom.pic-custom.pic-custom .hm-arch img { width: var(--pic-fw); height: auto; max-width: 100%; max-height: var(--pic-h); object-fit: contain; }
@media (max-width: 800px) {
  .hm-banner:has(.hm-arches.pic-custom), .hm-banner.pic-left:has(.hm-arches.pic-custom) { grid-template-columns: 1fr; }
  .hm-arches.n1.pic-custom.pic-custom.pic-custom .hm-arch img { width: 100%; max-height: 320px; }
}
"""
    open(p, "w", encoding="utf-8").write(c)
    print(p, "updated.")
