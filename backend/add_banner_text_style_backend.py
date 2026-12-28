"""Home banner: heading size, text size and text colour. Run from the backend folder. Safe to run twice."""
import re, shutil, sys

# 1. database model
p = "prisma/schema.prisma"
s = open(p, encoding="utf-8").read()
m = re.search(r"model Banner\s*\{.*?\n\}", s, re.S)
if not m: sys.exit("Could not find 'model Banner' in schema.prisma. Nothing changed.")
if "headingSize" in m.group(0):
    print("schema.prisma already done.")
else:
    shutil.copy(p, p + ".bak-bstyle")
    block = m.group(0)
    nb = block[:-1].rstrip("\n") + "\n  headingSize Int?\n  textSize    Int?\n  textColor   String?  @db.VarChar(9)\n}"
    open(p, "w", encoding="utf-8").write(s.replace(block, nb))
    print("schema.prisma updated.")

# 2. allowed fields
p = "src/content/content.config.ts"
s = open(p, encoding="utf-8").read()
if "headingSize" in s:
    print("content.config.ts already done.")
else:
    old = "textTone: { type: 'enum', required: true, values: ['light', 'dark'] },"
    if s.count(old) != 1: sys.exit("Could not find the banner textTone line in content.config.ts (apply home-layout first). Nothing changed.")
    new = ("textTone: { type: 'enum', values: ['light', 'dark'] },\n"
           "      headingSize: { type: 'int', nullable: true, maxValue: 200 },\n"
           "      textSize: { type: 'int', nullable: true, maxValue: 120 },\n"
           "      textColor: { type: 'string', nullable: true, max: 9 },")
    shutil.copy(p, p + ".bak-bstyle")
    open(p, "w", encoding="utf-8").write(s.replace(old, new))
    print("content.config.ts updated.")
print("Now run:  npx prisma db push && npx prisma generate   then restart the backend")
