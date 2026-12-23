#!/usr/bin/env python3
"""Adds the Video gallery page (/videos) and Admin > Videos. Run from frontend/src. Safe to run twice (.bak-videos backups)."""
import re, shutil, sys

def load(p): return open(p, encoding="utf-8").read()
def save(p, s):
    shutil.copy(p, p + ".bak-videos")
    open(p, "w", encoding="utf-8").write(s)

# App.jsx: route
p = "App.jsx"; s = load(p)
if "VideosPage" in s:
    print("App.jsx already has the videos page.")
else:
    a = 'import ArtistsPage from "./ArtistsPage";\n'
    b = '        <Route path="/artists" element={<ArtistsPage />} />\n'
    if s.count(a) != 1 or s.count(b) != 1: sys.exit("Could not find the Artists lines in App.jsx. Nothing changed.")
    s = s.replace(a, a + 'import VideosPage from "./VideosPage";\n').replace(b, b + '        <Route path="/videos" element={<VideosPage />} />\n')
    save(p, s); print("App.jsx updated.")

# AdminApp.jsx: config, menu, routes
p = "AdminApp.jsx"; s = load(p)
if "VIDEO_CONFIG" in s:
    print("AdminApp.jsx already has Videos.")
else:
    cfg = '''const VIDEO_CONFIG = {
  path: "videos", label: "Videos", resource: "videos", single: "video",
  help: "The Video gallery page (/videos). Paste a YouTube or Vimeo link, or a direct link to a video file (.mp4). Upload long videos to YouTube first, then paste the link here.",
  imageField: "thumbnailUrl", titleField: "title", subFn: (r) => [r.category, r.videoUrl].filter(Boolean).join(" · "),
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "videoUrl", label: "Video link", type: "text", required: true, hint: "YouTube or Vimeo link, or a link ending in .mp4" },
    { name: "description", label: "Short text", type: "textarea" },
    { name: "category", label: "Category (optional)", type: "text", hint: "e.g. Bharatanatyam. Videos with the same category get a filter button" },
    { name: "thumbnailUrl", label: "Cover picture (optional)", type: "image", hint: "YouTube videos use their own cover if you leave this empty" },
    ORDER, ACTIVE,
  ],
};

'''
    m = "const ARTIST_CATEGORIES ="
    if s.count(m) != 1: sys.exit("Could not find ARTIST_CATEGORIES in AdminApp.jsx. Nothing changed.")
    s = s.replace(m, cfg + m)
    a = '          <NavLink to="/admin/headings">Section headings</NavLink>\n'
    if s.count(a) != 1: sys.exit("Could not find the Section headings link. Nothing changed.")
    s = s.replace(a, '          <NavLink to="/admin/videos" end>Videos (gallery)</NavLink>\n' + a)
    a = "EVENT_CATEGORY_CONFIG, ARTIST_CONFIG].flatMap"
    if s.count(a) != 1: sys.exit("Could not find the routes list. Nothing changed.")
    s = s.replace(a, "EVENT_CATEGORY_CONFIG, ARTIST_CONFIG, VIDEO_CONFIG].flatMap")
    a = '        <Route path="artist-requests" element={<ArtistRequests />} />\n'
    if s.count(a) != 1: sys.exit("Could not find the artist-requests route. Nothing changed.")
    s = s.replace(a, a + '        <Route path="videos" element={<Manager key="videos" cfg={VIDEO_CONFIG} />} />\n')
    save(p, s); print("AdminApp.jsx updated.")
print("Done.")
