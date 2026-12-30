"""Registers the account menu controllers. Run from the backend folder: python3 add_account_menu_backend.py   Safe to run twice."""
import re, shutil, sys
p = "src/content/content.module.ts"
s = open(p, encoding="utf-8").read()
if "AccountMenuAdminController" in s:
    print("content.module.ts already has it."); sys.exit()
shutil.copy(p, p + ".bak-accmenu")
s = s.replace("@Module(", "import { AccountMenuPublicController, AccountMenuAdminController } from './account-menu.controller';\n\n@Module(", 1)
s, n = re.subn(r"(controllers:\s*\[)", r"\1AccountMenuPublicController, AccountMenuAdminController, ", s, count=1)
if n != 1: sys.exit("Could not find controllers: [...] in content.module.ts. Nothing changed.")
open(p, "w", encoding="utf-8").write(s)
print("content.module.ts updated. Next: python3 prisma/apply_account_menu.py, then npx prisma db push && npx prisma generate, then restart the backend.")
