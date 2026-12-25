# Adds "Show on the home page" tick box to the Marketplace categories admin form.
# Run from frontend/src:  python3 add_category_home.py
import os, shutil
p = "AdminApp.jsx"
s = open(p, encoding="utf-8").read()
i = s.find('resource: "marketCategories"')
if i < 0:
    print("Could not find the categories form"); raise SystemExit
j = s.find("ORDER, ACTIVE", i)
seg = s[i:j]
if "showOnHome" in seg:
    print("already done"); raise SystemExit
line = '      { name: "showOnHome", label: "Show on the home page", type: "checkbox", hint: "Tick the categories you want on the home page. If none are ticked, the first few are shown." },\n      '
n = s[:j] + line + s[j:]
shutil.copy(p, p + ".bak-cathome")
open(p, "w", encoding="utf-8").write(n)
print("updated", p)
