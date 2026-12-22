"""
Adds "showOnHome" to MarketProduct and MarketVendor in prisma/schema.prisma.
Safe to run twice. Makes a backup: schema.prisma.bak-market-home
Run from the backend folder:   python3 prisma/apply_market_featured.py
"""
import re, shutil, sys

path = "prisma/schema.prisma"
s = open(path, encoding="utf-8").read()
changed = False
backup_done = False

for model in ("MarketProduct", "MarketVendor"):
    m = re.search(r"model %s \{.*?\n\}\n" % model, s, re.S)
    if not m:
        sys.exit("Could not find model %s in schema.prisma. Is the marketplace schema added?" % model)
    block = m.group(0)
    if "showOnHome" in block:
        continue
    new = block.replace("  isActive ", "  showOnHome Boolean @default(false)\n  isActive ", 1)
    if new == block:
        sys.exit("Could not place the column in %s. Send me that model." % model)
    if not backup_done:
        shutil.copy(path, path + ".bak-market-home")
        backup_done = True
    s = s[: m.start()] + new + s[m.end():]
    changed = True

if changed:
    open(path, "w", encoding="utf-8").write(s)
    print("Done. showOnHome added. Backup: schema.prisma.bak-market-home")
else:
    print("Already applied - nothing to do.")
