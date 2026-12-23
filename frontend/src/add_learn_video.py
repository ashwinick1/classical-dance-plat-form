#!/usr/bin/env python3
"""Makes Learn & Explore cards play a video on the page when their Link is a YouTube/Vimeo/.mp4 link.
Run from frontend/src:  python3 add_learn_video.py     (safe to run twice; backup App.jsx.bak-learnvideo)"""
import re, shutil, sys
p = "App.jsx"
s = open(p, encoding="utf-8").read()
if "LearnCard" in s:
    print("App.jsx already has it.")
else:
    pat = re.compile(r'<Wrap className="learn-card" key=\{item\.id\} to=\{item\.linkUrl\}>.*?</Wrap>', re.S)
    s, n = pat.subn('<LearnCard key={item.id} item={item} Wrap={Wrap} />', s, count=1)
    if n != 1: sys.exit("Could not find the Learn & Explore card in App.jsx. Nothing changed.")
    m = re.search(r'import [^\n]*from "\./SiteTheme";\n', s)
    if not m: sys.exit("Could not find the SiteTheme import in App.jsx. Nothing changed.")
    s = s[:m.end()] + 'import { LearnCard } from "./LearnVideo";\n' + s[m.end():]
    shutil.copy(p, p + ".bak-learnvideo")
    open(p, "w", encoding="utf-8").write(s)
    print("App.jsx updated.")
