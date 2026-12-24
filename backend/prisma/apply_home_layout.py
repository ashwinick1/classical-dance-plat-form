"""Adds the HomeSection table (home page layout) and text/button fields on home banners.
Safe to run twice. Run from the backend folder: python3 prisma/apply_home_layout.py"""
import re, shutil, sys
path = "prisma/schema.prisma"
s = open(path, encoding="utf-8").read()
if "model HomeSection" in s:
    print("Already applied - nothing to do.")
else:
    m = re.search(r"model Banner\s*\{.*?\n\}", s, re.S)
    if not m: sys.exit("Could not find 'model Banner' in schema.prisma. Nothing changed.")
    shutil.copy(path, path + ".bak-layout")
    block = m.group(0)
    new_block = block[:-1].rstrip("\n") + """
  heading    String?  @db.VarChar(200)
  text       String?  @db.VarChar(400)
  buttonText String?  @db.VarChar(60)
  buttonUrl  String?  @db.VarChar(500)
  textAlign  String   @default("left") @db.VarChar(10)
  textTone   String   @default("light") @db.VarChar(10)
}"""
    s = s.replace(block, new_block)
    s = s.rstrip("\n") + """

model HomeSection {
  id          Int      @id @default(autoincrement())
  type        String   @db.VarChar(20)
  builtinKey  String?  @db.VarChar(30)
  title       String?  @db.VarChar(200)
  subtitle    String?  @db.VarChar(300)
  body        String?  @db.Text
  imageUrl    String?  @db.VarChar(500)
  videoUrl    String?  @db.VarChar(500)
  buttonText  String?  @db.VarChar(60)
  buttonUrl   String?  @db.VarChar(500)
  button2Text String?  @db.VarChar(60)
  button2Url  String?  @db.VarChar(500)
  align       String   @default("left") @db.VarChar(10)
  theme       String   @default("light") @db.VarChar(10)
  imageSide   String   @default("left") @db.VarChar(10)
  height      Int?
  sortOrder   Int      @default(0)
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
"""
    open(path, "w", encoding="utf-8").write(s)
    print("Done. HomeSection added and Banner extended. Backup: schema.prisma.bak-layout")
