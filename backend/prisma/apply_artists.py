"""
Adds the Artist and ArtistRequest tables to prisma/schema.prisma. Safe to run twice.
Backup: schema.prisma.bak-artists
Run from the backend folder:   python3 prisma/apply_artists.py
"""
import shutil
path = "prisma/schema.prisma"
s = open(path, encoding="utf-8").read()
if "model Artist " in s:
    print("Already applied - nothing to do.")
else:
    shutil.copy(path, path + ".bak-artists")
    s = s.rstrip("\n") + """

model Artist {
  id         Int      @id @default(autoincrement())
  name       String   @db.VarChar(200)
  role       String   @db.VarChar(200)
  category   String   @db.VarChar(60)
  dance      String   @db.VarChar(60)
  place      String?  @db.VarChar(200)
  region     String?  @db.VarChar(100)
  years      Int      @default(0)
  imageUrl   String?  @db.VarChar(500)
  isFeatured Boolean  @default(false)
  sortOrder  Int      @default(0)
  isActive   Boolean  @default(true)
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@index([isActive, sortOrder])
}

model ArtistRequest {
  id        Int      @id @default(autoincrement())
  name      String   @db.VarChar(120)
  email     String   @db.VarChar(190)
  phone     String   @db.VarChar(20)
  category  String   @db.VarChar(60)
  dance     String   @db.VarChar(60)
  place     String   @db.VarChar(120)
  years     Int      @default(0)
  about     String?  @db.Text
  link      String?  @db.VarChar(300)
  imageUrl  String?  @db.VarChar(500)
  status    String   @default("NEW") @db.VarChar(20)
  createdAt DateTime @default(now())

  @@index([status])
}
"""
    open(path, "w", encoding="utf-8").write(s)
    print("Done. Artist and ArtistRequest added. Backup: schema.prisma.bak-artists")
