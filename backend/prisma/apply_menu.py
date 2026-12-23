"""
Adds the MenuItem table (the website's header menu) to prisma/schema.prisma. Safe to run twice.
Backup: schema.prisma.bak-menu
Run from the backend folder:   python3 prisma/apply_menu.py
"""
import shutil
path = "prisma/schema.prisma"
s = open(path, encoding="utf-8").read()
if "model MenuItem" in s:
    print("Already applied - nothing to do.")
else:
    shutil.copy(path, path + ".bak-menu")
    s = s.rstrip("\n") + """

model MenuItem {
  id        Int      @id @default(autoincrement())
  label     String   @db.VarChar(60)
  url       String   @db.VarChar(300)
  parentId  Int?
  showFor   String   @default("all") @db.VarChar(20)
  newTab    Boolean  @default(false)
  sortOrder Int      @default(0)
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([parentId])
}
"""
    open(path, "w", encoding="utf-8").write(s)
    print("Done. MenuItem added. Backup: schema.prisma.bak-menu")
