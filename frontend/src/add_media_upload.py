#!/usr/bin/env python3
"""Lets MP3 files be uploaded/played too (admin upload + videos page). Run from frontend/src. Safe to run twice."""
import shutil, sys
def edit(p, pairs):
    s = open(p, encoding="utf-8").read()
    if "mp4|webm|mov|m4v|mp3" in s or "mp4|webm|ogg|mov|mp3" in s:
        print(p, "already done."); return
    for a, b in pairs:
        if a not in s: sys.exit("Could not find %r in %s. Nothing changed." % (a, p))
        s = s.replace(a, b)
    shutil.copy(p, p + ".bak-media")
    open(p, "w", encoding="utf-8").write(s)
    print(p, "updated.")
edit("AdminApp.jsx", [("mp4|webm|mov|m4v", "mp4|webm|mov|m4v|mp3"), (".mov,.m4v\"", ".mov,.m4v,.mp3,audio/mpeg\""), ("Choose an MP4, WebM or MOV video.", "Choose an MP4, WebM, MOV or MP3 file.")])
edit("VideosPage.jsx", [("mp4|webm|ogg|mov", "mp4|webm|ogg|mov|mp3")])
