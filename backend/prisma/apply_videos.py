"""Adds the Video table to prisma/schema.prisma. Safe to run twice. Run from the backend folder: python3 prisma/apply_videos.py"""
import shutil
path = "prisma/schema.prisma"
s = open(path, encoding="utf-8").read()
if "model Video " in s:
    print("Already applied - nothing to do.")
else:
    shutil.copy(path, path + ".bak-videos")
    s = s.rstrip("\n") + """

model Video {
  id           Int      @id @default(autoincrement())
  title        String   @db.VarChar(200)
  description  String?  @db.VarChar(600)
  videoUrl     String   @db.VarChar(500)
  thumbnailUrl String?  @db.VarChar(500)
  category     String?  @db.VarChar(60)
  sortOrder    Int      @default(0)
  isActive     Boolean  @default(true)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}
"""
    open(path, "w", encoding="utf-8").write(s)
    print("Done. Video added. Backup: schema.prisma.bak-videos")
