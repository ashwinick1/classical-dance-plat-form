#!/usr/bin/env python3
"""Adds the 'bookingMode' column to model Event in prisma/schema.prisma (safe to run twice).
Run from the backend folder:   python3 prisma/apply_booking_mode.py"""
import re, shutil, sys
path = "prisma/schema.prisma"
s = open(path, encoding="utf-8").read()
m = re.search(r"model Event \{.*?\n\}\n", s, re.S)
if not m:
    sys.exit("Could not find 'model Event' in schema.prisma")
block = m.group(0)
if "bookingMode" in block:
    print("Already applied - nothing to do."); sys.exit(0)
if "showOnHome" not in block:
    sys.exit("Run apply_event_schema.py first (model Event is missing the events columns).")
shutil.copy(path, path + ".bak-booking")
new = re.sub(r"(\n)(\s*)(showOnHome\s)", lambda k: k.group(1) + k.group(2) + "bookingMode String?   @db.VarChar(20)\n" + k.group(2) + k.group(3), block, count=1)
s = s[:m.start()] + new + s[m.end():]
open(path, "w", encoding="utf-8").write(s)
print("Done. bookingMode added to model Event. Backup: schema.prisma.bak-booking")
