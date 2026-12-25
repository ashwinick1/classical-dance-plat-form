# Home page marketplace rows show ONLY items ticked "Show on the home page".
# Run from the backend folder:  python3 make_home_strict_backend.py
import shutil
p = "src/content/content.service.ts"
s = open(p, encoding="utf-8").read()
a = "return (marked.length ? marked : rows).slice(0, max);"
if "marked.length ? marked : rows" not in s:
    print("already done (or different code) - nothing to change"); raise SystemExit
shutil.copy(p, p + ".bak-strict")
s = s.replace(a, "return marked.slice(0, max);")
open(p, "w", encoding="utf-8").write(s)
print("updated", p, "- restart the backend")
