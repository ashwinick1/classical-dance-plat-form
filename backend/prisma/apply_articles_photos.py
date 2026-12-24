"""Adds the Article and Photo tables to prisma/schema.prisma. Safe to run twice. Run from the backend folder: python3 prisma/apply_articles_photos.py"""
import shutil
path = "prisma/schema.prisma"
s = open(path, encoding="utf-8").read()
if "model Article " in s:
    print("Already applied - nothing to do.")
else:
    shutil.copy(path, path + ".bak-articles")
    s = s.rstrip("\n") + """

model Article {
  id             Int      @id @default(autoincrement())
  title          String   @db.VarChar(200)
  summary        String?  @db.VarChar(400)
  body           String   @db.Text
  imageUrl       String?  @db.VarChar(500)
  author         String?  @db.VarChar(120)
  category       String?  @db.VarChar(60)
  sortOrder      Int      @default(0)
  isActive       Boolean  @default(true)
  status         String   @default("APPROVED") @db.VarChar(20)
  submittedBy    String?  @db.VarChar(120)
  submittedEmail String?  @db.VarChar(160)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
}

model Photo {
  id             Int      @id @default(autoincrement())
  title          String   @db.VarChar(200)
  imageUrl       String   @db.VarChar(500)
  caption        String?  @db.VarChar(300)
  category       String?  @db.VarChar(60)
  sortOrder      Int      @default(0)
  isActive       Boolean  @default(true)
  status         String   @default("APPROVED") @db.VarChar(20)
  submittedBy    String?  @db.VarChar(120)
  submittedEmail String?  @db.VarChar(160)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
}
"""
    open(path, "w", encoding="utf-8").write(s)
    print("Done. Article and Photo added. Backup: schema.prisma.bak-articles")
