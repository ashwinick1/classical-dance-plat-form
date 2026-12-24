#!/usr/bin/env python3
"""Adds the 'Add your video' page (/videos/add), a button on /videos and the 'new submission' note in Admin > Videos.
Run from frontend/src. Safe to run twice (.bak-vsub backups)."""
import re, shutil, sys

def load(p): return open(p, encoding="utf-8").read()
def save(p, s):
    shutil.copy(p, p + ".bak-vsub")
    open(p, "w", encoding="utf-8").write(s)

# App.jsx route
p = "App.jsx"; s = load(p)
if "SubmitVideoPage" in s:
    print("App.jsx already has the page.")
else:
    a = 'import VideosPage from "./VideosPage";\n'
    b = '        <Route path="/videos" element={<VideosPage />} />\n'
    if s.count(a) != 1 or s.count(b) != 1: sys.exit("Could not find the Videos lines in App.jsx. Apply the video gallery first. Nothing changed.")
    s = s.replace(a, a + 'import SubmitVideoPage from "./SubmitVideoPage";\n').replace(b, b + '        <Route path="/videos/add" element={<SubmitVideoPage />} />\n')
    save(p, s); print("App.jsx updated.")

# VideosPage.jsx button
p = "VideosPage.jsx"; s = load(p)
if "/videos/add" in s:
    print("VideosPage.jsx already has the button.")
else:
    a = '<main className="vg-main">\n'
    if s.count(a) != 1: sys.exit("Could not find <main> in VideosPage.jsx. Nothing changed.")
    s = s.replace(a, a + '        <div className="vg-add"><Link to="/videos/add">+ Add your video</Link></div>\n')
    s = s.replace('import { X, Play } from "lucide-react";\n', 'import { X, Play } from "lucide-react";\nimport { Link } from "react-router-dom";\n', 1)
    if 'import { Link } from "react-router-dom"' not in s: sys.exit("Could not add the Link import. Nothing changed.")
    s += "\n"
    save(p, s)
    css = open("VideosPage.css", encoding="utf-8").read()
    if ".vg-add" not in css:
        css += "\n.vg-add { display: flex; justify-content: flex-end; margin-bottom: 18px; }\n.vg-add a { background: #064b4b; color: #fff; text-decoration: none; font-weight: 600; padding: 10px 20px; border-radius: 8px; }\n.vg-add a:focus-visible { outline: 3px solid #c9aa65; outline-offset: 2px; }\n"
        open("VideosPage.css", "w", encoding="utf-8").write(css)
    print("VideosPage.jsx updated.")

# AdminApp.jsx: show who submitted
p = "AdminApp.jsx"; s = load(p)
old = 'subFn: (r) => [r.category, r.videoUrl].filter(Boolean).join(" · "),'
if "r.submittedBy" in s:
    print("AdminApp.jsx already shows submissions.")
elif s.count(old) != 1:
    print("Note: could not find the Videos list line in AdminApp.jsx; skipped the 'new submission' note (everything else works).")
else:
    s = s.replace(old, 'subFn: (r) => [r.status === "PENDING" && !r.isActive ? "NEW SUBMISSION - tick Show on website to approve" : "", r.submittedBy ? `from ${r.submittedBy} (${r.submittedEmail || ""})` : "", r.category, r.videoUrl].filter(Boolean).join(" · "),')
    save(p, s); print("AdminApp.jsx updated.")
print("Done.")
