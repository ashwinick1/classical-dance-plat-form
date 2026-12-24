"""Adds submission fields to the Video table. Safe to run twice. Run from the backend folder: python3 prisma/apply_video_submissions.py"""
import shutil, sys
path = "prisma/schema.prisma"
s = open(path, encoding="utf-8").read()
if "submittedBy" in s:
    print("Already applied - nothing to do.")
else:
    i = s.find("model Video ")
    if i < 0: sys.exit("Video model not found. Apply the video gallery first.")
    j = s.index("\n}", i)
    shutil.copy(path, path + ".bak-vsub")
    add = '\n  status         String   @default("APPROVED") @db.VarChar(20)\n  submittedBy    String?  @db.VarChar(120)\n  submittedEmail String?  @db.VarChar(160)'
    s = s[:j] + add + s[j:]
    open(path, "w", encoding="utf-8").write(s)
    print("Done. Video submission fields added. Backup: schema.prisma.bak-vsub")
