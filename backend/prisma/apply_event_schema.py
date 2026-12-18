#!/usr/bin/env python3
"""
Updates prisma/schema.prisma for the Events features:
  - adds new columns to model Event
  - adds models EventBooking and EventSubmission
Safe to run twice (it does nothing if already applied). Makes a backup: schema.prisma.bak-events
Run from the backend folder:   python3 prisma/apply_event_schema.py
"""
import re, shutil, sys

path = "prisma/schema.prisma"
s = open(path, encoding="utf-8").read()

if "model EventBooking" in s:
    print("Already applied - nothing to do.")
    sys.exit(0)

m = re.search(r"model Event \{.*?\n\}\n", s, re.S)
if not m:
    sys.exit("Could not find 'model Event' in schema.prisma. Is the admin schema added?")

shutil.copy(path, path + ".bak-events")

NEW_EVENT = '''model Event {
  id          Int       @id @default(autoincrement())
  category    String    @db.VarChar(60)
  title       String    @db.VarChar(200)
  dateLabel   String    @db.VarChar(100)
  location    String    @db.VarChar(200)
  imageUrl    String?   @db.VarChar(500)
  linkUrl     String?   @db.VarChar(500)
  startDate   DateTime?
  endDate     DateTime?
  danceForm   String?   @db.VarChar(60)
  venue       String?   @db.VarChar(200)
  city        String?   @db.VarChar(100)
  isFree      Boolean   @default(false)
  price       Int?
  description String?   @db.Text
  organizer   String?   @db.VarChar(200)
  showOnHome  Boolean   @default(true)
  sortOrder   Int       @default(0)
  isActive    Boolean   @default(true)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  bookings    EventBooking[]
}

// A visitor's ticket request (kind BOOKING) or registration (kind REGISTRATION)
model EventBooking {
  id        Int      @id @default(autoincrement())
  eventId   Int
  event     Event    @relation(fields: [eventId], references: [id], onDelete: Cascade)
  kind      String   @db.VarChar(20)
  name      String   @db.VarChar(120)
  email     String   @db.VarChar(190)
  phone     String?  @db.VarChar(30)
  seats     Int      @default(1)
  note      String?  @db.VarChar(500)
  status    String   @default("NEW") @db.VarChar(20)
  createdAt DateTime @default(now())

  @@index([eventId])
}

// "Organize an Event" requests from the website
model EventSubmission {
  id            Int       @id @default(autoincrement())
  organizerName String    @db.VarChar(120)
  email         String    @db.VarChar(190)
  phone         String?   @db.VarChar(30)
  title         String    @db.VarChar(200)
  eventType     String    @db.VarChar(40)
  danceForm     String?   @db.VarChar(60)
  startDate     DateTime
  endDate       DateTime?
  venue         String    @db.VarChar(200)
  city          String    @db.VarChar(100)
  isFree        Boolean   @default(false)
  price         Int?
  description   String?   @db.Text
  status        String    @default("NEW") @db.VarChar(20)
  createdAt     DateTime  @default(now())
}
'''
s = s[: m.start()] + NEW_EVENT + s[m.end():]
open(path, "w", encoding="utf-8").write(s)
print("Done. Events columns + EventBooking + EventSubmission added. Backup: schema.prisma.bak-events")
