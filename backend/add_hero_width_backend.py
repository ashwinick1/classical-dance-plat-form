"""Adds 'home banner maximum width' to the site settings. Run from the backend folder. Safe to run twice."""
import shutil, sys
p = "src/content/content.config.ts"
s = open(p, encoding="utf-8").read()
if "hero_max_width" in s:
    print("Already applied - nothing to do.")
else:
    a, b = "  hero_height_mobile: 'number',\n", "  hero_height_mobile: [140, 600],\n"
    if s.count(a) != 1 or s.count(b) != 1:
        sys.exit("Could not find hero_height_mobile in content.config.ts (apply theme-options first). Nothing changed.")
    shutil.copy(p, p + ".bak-herow")
    s = s.replace(a, a + "  hero_max_width: 'number',\n").replace(b, b + "  hero_max_width: [400, 2400],\n")
    open(p, "w", encoding="utf-8").write(s)
    print("content.config.ts updated. Restart the backend.")
