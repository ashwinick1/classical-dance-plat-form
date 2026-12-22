#!/usr/bin/env python3
"""Adds the 'imageUrl' column to model EventSubmission in prisma/schema.prisma (safe to run twice).
Run from the backend folder:   python3 prisma/apply_submission_image.py"""
import re, shutil, sys
path = "prisma/schema.prisma"
s = open(path, encoding="utf-8").read()
m = re.search(r"model EventSubmission \{.*?\n\}\n", s, re.S)
if not m:
    sys.exit("Could not find 'model EventSubmission'. Run apply_event_schema.py first.")
block = m.group(0)
if "imageUrl" in block:
    print("Already applied - nothing to do."); sys.exit(0)
shutil.copy(path, path + ".bak-subimage")
new = re.sub(r"(\n)(\s*)(status\s)", lambda k: k.group(1) + k.group(2) + "imageUrl      String?   @db.VarChar(500)\n" + k.group(2) + k.group(3), block, count=1)
s = s[:m.start()] + new + s[m.end():]
open(path, "w", encoding="utf-8").write(s)
print("Done. imageUrl added to model EventSubmission. Backup: schema.prisma.bak-subimage")
