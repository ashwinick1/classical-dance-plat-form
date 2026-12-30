"""Adds the shop tables (ShopOrder, ShopOrderItem) to prisma/schema.prisma.
Run from the backend folder:  python3 prisma/apply_shop.py     Safe to run twice (backup: schema.prisma.bak-shop)"""
import shutil, sys
p = "prisma/schema.prisma"
s = open(p, encoding="utf-8").read()
if "model ShopOrder " in s:
    print("Already applied - nothing to do."); sys.exit()
shutil.copy(p, p + ".bak-shop")
s = s.rstrip("\n") + '''

model ShopOrder {
  id                Int             @id @default(autoincrement())
  orderNo           String          @unique @db.VarChar(40)
  userId            Int
  name              String          @db.VarChar(120)
  phone             String          @db.VarChar(20)
  address           String          @db.VarChar(400)
  city              String          @db.VarChar(100)
  state             String          @db.VarChar(100)
  pincode           String          @db.VarChar(10)
  total             Int
  status            String          @default("PENDING_PAYMENT") @db.VarChar(20)
  razorpayOrderId   String?         @db.VarChar(60)
  razorpayPaymentId String?         @db.VarChar(60)
  createdAt         DateTime        @default(now())
  updatedAt         DateTime        @updatedAt
  items             ShopOrderItem[]

  @@index([userId])
  @@index([razorpayOrderId])
}

model ShopOrderItem {
  id        Int       @id @default(autoincrement())
  orderId   Int
  order     ShopOrder @relation(fields: [orderId], references: [id], onDelete: Cascade)
  productId Int?
  ownerId   Int?
  name      String    @db.VarChar(200)
  price     Int
  qty       Int
  imageUrl  String?   @db.VarChar(500)

  @@index([orderId])
  @@index([ownerId])
}
'''
open(p, "w", encoding="utf-8").write(s)
print("Done. ShopOrder and ShopOrderItem added. Now run: npx prisma db push && npx prisma generate")
