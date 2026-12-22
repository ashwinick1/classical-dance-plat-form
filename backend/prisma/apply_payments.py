"""
Adds the payment columns to model EventBooking in prisma/schema.prisma.
Safe to run twice. Makes a backup: schema.prisma.bak-payments
Run from the backend folder:   python3 prisma/apply_payments.py
"""
import re, shutil, sys

path = "prisma/schema.prisma"
s = open(path, encoding="utf-8").read()

if "razorpayOrderId" in s:
    print("Already applied - nothing to do.")
    sys.exit(0)

m = re.search(r"model EventBooking \{.*?\n\}\n", s, re.S)
if not m:
    sys.exit("Could not find 'model EventBooking' in schema.prisma. Apply the events schema first.")

block = m.group(0)
new = block.replace(
    "  createdAt DateTime @default(now())",
    '''  paymentStatus     String    @default("NONE") @db.VarChar(20)
  amount            Int?
  razorpayOrderId   String?   @db.VarChar(60)
  razorpayPaymentId String?   @db.VarChar(60)
  paidAt            DateTime?
  createdAt DateTime @default(now())''',
    1,
)
if new == block:
    sys.exit("Could not place the new columns. Send me your EventBooking model.")
new = new.replace("  @@index([eventId])", "  @@index([eventId])\n  @@index([razorpayOrderId])", 1)

shutil.copy(path, path + ".bak-payments")
open(path, "w", encoding="utf-8").write(s[: m.start()] + new + s[m.end():])
print("Done. Payment columns added to EventBooking. Backup: schema.prisma.bak-payments")
