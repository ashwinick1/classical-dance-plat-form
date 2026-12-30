"""Adds the AccountMenuItem table (the My Account menu) to prisma/schema.prisma. Safe to run twice.
Backup: schema.prisma.bak-accmenu
Run from the backend folder:   python3 prisma/apply_account_menu.py"""
import shutil
path = "prisma/schema.prisma"
s = open(path, encoding="utf-8").read()
if "model AccountMenuItem" in s:
    print("Already applied - nothing to do.")
else:
    shutil.copy(path, path + ".bak-accmenu")
    s = s.rstrip("\n") + """

model AccountMenuItem {
  id        Int      @id @default(autoincrement())
  label     String   @db.VarChar(60)
  url       String   @db.VarChar(300)
  icon      String   @default("link") @db.VarChar(30)
  showFor   String   @default("all") @db.VarChar(20)
  newTab    Boolean  @default(false)
  sortOrder Int      @default(0)
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
"""
    open(path, "w", encoding="utf-8").write(s)
    print("Done. AccountMenuItem added. Now run: npx prisma db push && npx prisma generate")
