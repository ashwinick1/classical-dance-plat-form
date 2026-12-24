#!/usr/bin/env python3
"""Adds the Articles and Photo Gallery pages, their 'add yours' pages and Admin > Articles / Photos.
Run from frontend/src. Safe to run twice (.bak-community backups)."""
import shutil, sys

def load(p): return open(p, encoding="utf-8").read()
def save(p, s):
    shutil.copy(p, p + ".bak-community")
    open(p, "w", encoding="utf-8").write(s)

# ---- App.jsx
p = "App.jsx"; s = load(p)
if "ArticlesPage" in s:
    print("App.jsx already has the pages.")
else:
    a = 'import ArtistsPage from "./ArtistsPage";\n'
    b = '        <Route path="/artists" element={<ArtistsPage />} />\n'
    if s.count(a) != 1 or s.count(b) != 1: sys.exit("Could not find the Artists lines in App.jsx. Nothing changed.")
    s = s.replace(a, a + 'import ArticlesPage, { ArticleDetailPage } from "./ArticlesPage";\nimport GalleryPage from "./GalleryPage";\nimport { SubmitArticlePage, SubmitPhotoPage } from "./SubmitCommunityPages";\n')
    s = s.replace(b, b + '        <Route path="/articles" element={<ArticlesPage />} />\n        <Route path="/articles/add" element={<SubmitArticlePage />} />\n        <Route path="/articles/:id" element={<ArticleDetailPage />} />\n        <Route path="/gallery" element={<GalleryPage />} />\n        <Route path="/gallery/add" element={<SubmitPhotoPage />} />\n')
    save(p, s); print("App.jsx updated.")

# ---- AdminApp.jsx
p = "AdminApp.jsx"; s = load(p)
if "ARTICLE_CONFIG" in s:
    print("AdminApp.jsx already has Articles and Photos.")
else:
    cfg = '''const ARTICLE_CONFIG = {
  path: "articles", label: "Articles", resource: "articles", single: "article",
  help: "Articles & Insights (/articles). Articles sent by visitors arrive hidden: open them, check, and tick Show on website to approve.",
  imageField: "imageUrl", titleField: "title",
  subFn: (r) => [r.status === "PENDING" && !r.isActive ? "NEW SUBMISSION - tick Show on website to approve" : "", r.submittedBy ? `from ${r.submittedBy} (${r.submittedEmail || ""})` : "", r.category].filter(Boolean).join(" · "),
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "summary", label: "Short summary", type: "textarea", hint: "Shown on the article card" },
    { name: "body", label: "Article", type: "textarea", rows: 14, required: true, hint: "Leave an empty line between paragraphs" },
    { name: "imageUrl", label: "Cover picture", type: "image" },
    { name: "author", label: "Author", type: "text" },
    { name: "category", label: "Category (optional)", type: "text", hint: "Articles with the same category get a filter button" },
    ORDER, ACTIVE,
  ],
};

const PHOTO_CONFIG = {
  path: "photos", label: "Photos", resource: "photos", single: "photo",
  help: "The Photo Gallery (/gallery). Photos sent by visitors arrive hidden: check them and tick Show on website to approve.",
  imageField: "imageUrl", titleField: "title",
  subFn: (r) => [r.status === "PENDING" && !r.isActive ? "NEW SUBMISSION - tick Show on website to approve" : "", r.submittedBy ? `from ${r.submittedBy} (${r.submittedEmail || ""})` : "", r.category, r.caption].filter(Boolean).join(" · "),
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "imageUrl", label: "Photo", type: "image", required: true },
    { name: "caption", label: "Caption", type: "text" },
    { name: "category", label: "Category (optional)", type: "text", hint: "Photos with the same category get a filter button" },
    ORDER, ACTIVE,
  ],
};

'''
    def rep(a, b):
        global s
        if s.count(a) != 1: sys.exit("Could not find this in AdminApp.jsx: " + a[:70] + "\nApply the video gallery first. Nothing changed.")
        s = s.replace(a, b)
    rep("const ARTIST_CATEGORIES =", cfg + "const ARTIST_CATEGORIES =")
    rep('          <NavLink to="/admin/videos" end>Videos (gallery)</NavLink>\n',
        '          <NavLink to="/admin/videos" end>Videos (gallery)</NavLink>\n          <NavLink to="/admin/articles" end>Articles</NavLink>\n          <NavLink to="/admin/photos" end>Photos (gallery)</NavLink>\n')
    rep("VIDEO_CONFIG].flatMap", "VIDEO_CONFIG, ARTICLE_CONFIG, PHOTO_CONFIG].flatMap")
    rep('        <Route path="videos" element={<Manager key="videos" cfg={VIDEO_CONFIG} />} />\n',
        '        <Route path="videos" element={<Manager key="videos" cfg={VIDEO_CONFIG} />} />\n        <Route path="articles" element={<Manager key="articles" cfg={ARTICLE_CONFIG} />} />\n        <Route path="photos" element={<Manager key="photos" cfg={PHOTO_CONFIG} />} />\n')
    rep("<textarea rows={3} value={values[f.name]}", "<textarea rows={f.rows || 3} value={values[f.name]}")
    save(p, s); print("AdminApp.jsx updated.")
print("Done.")
