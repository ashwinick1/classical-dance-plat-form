"""
Adds the UploadedImage table (pictures are stored in the database) to prisma/schema.prisma.
Safe to run twice. Backup: schema.prisma.bak-uploads
Run from the backend folder:   python3 prisma/apply_uploaded_image.py
"""
import shutil
path = "prisma/schema.prisma"
s = open(path, encoding="utf-8").read()
if "model UploadedImage" in s:
    print("Already applied - nothing to do.")
else:
    shutil.copy(path, path + ".bak-uploads")
    s = s.rstrip("\n") + """

model UploadedImage {
  id        Int      @id @default(autoincrement())
  name      String   @unique
  mime      String
  data      Bytes
  createdAt DateTime @default(now())
}
"""
    open(path, "w", encoding="utf-8").write(s)
    print("Done. UploadedImage added. Backup: schema.prisma.bak-uploads")
