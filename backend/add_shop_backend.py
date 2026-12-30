"""Registers the shop controllers. Run from the backend folder: python3 add_shop_backend.py   Safe to run twice."""
import re, shutil, sys
p = "src/content/content.module.ts"
s = open(p, encoding="utf-8").read()
if "ShopController" in s:
    print("content.module.ts already has it."); sys.exit()
shutil.copy(p, p + ".bak-shop")
s = s.replace("@Module(", "import { ShopController, AdminShopController, VendorOrdersController } from './shop.controller';\n\n@Module(", 1)
s, n = re.subn(r"(controllers:\s*\[)", r"\1ShopController, AdminShopController, VendorOrdersController, ", s, count=1)
if n != 1: sys.exit("Could not find controllers: [...] in content.module.ts. Nothing changed.")
open(p, "w", encoding="utf-8").write(s)
print("content.module.ts updated. Now: python3 prisma/apply_shop.py, npx prisma db push && npx prisma generate, restart the backend.")
