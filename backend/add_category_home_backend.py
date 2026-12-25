# Adds "Show on the home page" to marketplace categories (backend).
# Run from the backend folder:  python3 add_category_home_backend.py
import re, os, shutil

def patch(path, fn, tag):
    if not os.path.exists(path):
        print("MISSING", path); return
    s = open(path, encoding="utf-8").read()
    n = fn(s)
    if n is None:
        print("Could not find the place to change in", path); return
    if n == s:
        print("already done:", path); return
    shutil.copy(path, path + ".bak-" + tag)
    open(path, "w", encoding="utf-8").write(n)
    print("updated", path)

def schema(s):
    m = re.search(r"model MarketCategory \{.*?\n\}", s, re.S)
    if not m: return None
    block = m.group(0)
    if "showOnHome" in block: return s
    nb = re.sub(r"(\n\s*isActive\s+Boolean\s+@default\(true\)[^\n]*)", r"\1\n  showOnHome Boolean @default(false)", block, count=1)
    if nb == block: return None
    return s.replace(block, nb)

def config(s):
    m = re.search(r"marketCategories: \{.*?\n  \},", s, re.S)
    if not m: return None
    block = m.group(0)
    if "showOnHome" in block: return s
    nb = block.replace("      isActive: { type: 'bool' },", "      showOnHome: { type: 'bool' },\n      isActive: { type: 'bool' },", 1)
    if nb == block: return None
    return s.replace(block, nb)

def service(s):
    if "pick(mCats" in s: return s
    a = "this.prisma.marketCategory.findMany({ where: { isActive: true }, orderBy: RESOURCES.marketCategories.orderBy, take: 6 })"
    b = "this.prisma.marketCategory.findMany({ where: { isActive: true }, orderBy: RESOURCES.marketCategories.orderBy })"
    c = "categories: mCats,"
    if a not in s or c not in s: return None
    return s.replace(a, b).replace(c, "categories: pick(mCats, 6),", 1)

patch("prisma/schema.prisma", schema, "cathome")
patch("src/content/content.config.ts", config, "cathome")
patch("src/content/content.service.ts", service, "cathome")
print("Now run:  npx prisma db push && npx prisma generate   then restart the backend")
