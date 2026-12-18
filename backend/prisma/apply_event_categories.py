#!/usr/bin/env python3
"""
Updates prisma/schema.prisma for admin-managed event categories:
  - adds the 'bookingMode' column to model Event (if missing)
  - adds model EventCategory (if missing)
Safe to run twice. Makes a backup: schema.prisma.bak-categories
Run from the backend folder:   python3 prisma/apply_event_categories.py
"""
import re, shutil, sys

path = "prisma/schema.prisma"
s = open(path, encoding="utf-8").read()

m = re.search(r"model Event \{.*?\n\}\n", s, re.S)
if not m:
    sys.exit("Could not find 'model Event' in schema.prisma")
block = m.group(0)
if "showOnHome" not in block:
    sys.exit("Run apply_event_schema.py first (model Event is missing the events columns).")

changed = False
shutil.copy(path, path + ".bak-categories")

if "bookingMode" not in block:
    new = re.sub(r"(\n)(\s*)(showOnHome\s)", lambda k: k.group(1) + k.group(2) + "bookingMode String?   @db.VarChar(20)\n" + k.group(2) + k.group(3), block, count=1)
    s = s[: m.start()] + new + s[m.end():]
    print("Added bookingMode to model Event")
    changed = True

if "model EventCategory" not in s:
    s = s.rstrip("\n") + '''

// The event types shown in the bar on the Events page (Festivals, Workshops, ...). Managed in the admin.
model EventCategory {
  id             Int      @id @default(autoincrement())
  name           String   @unique @db.VarChar(60)
  label          String   @db.VarChar(60)
  icon           String?  @db.VarChar(40)
  defaultBooking String   @default("TICKETS") @db.VarChar(20)
  sortOrder      Int      @default(0)
  isActive       Boolean  @default(true)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
}
'''
    print("Added model EventCategory")
    changed = True

if changed:
    open(path, "w", encoding="utf-8").write(s)
    print("Done. Backup: schema.prisma.bak-categories")
else:
    print("Already applied - nothing to do.")
