# Adds the "Maroon and cream" look to the theme presets (Admin -> Website settings).
# Run from frontend/src:  python3 add_maroon_preset.py
import shutil
p = "SiteTheme.jsx"
s = open(p, encoding="utf-8").read()
if "Maroon and cream" in s:
    print("already done"); raise SystemExit
i = s.find("export const THEME_PRESETS = [")
j = s.find("\n];", i)
if i < 0 or j < 0:
    print("Could not find THEME_PRESETS in SiteTheme.jsx"); raise SystemExit
new = '''
  { name: "Maroon and cream", note: "Deep wine red with warm gold", swatch: ["#6b1f2e", "#d99a3e", "#fbf6eb"],
    values: { color_primary: "#6b1f2e", color_secondary: "#d99a3e", color_secondary_light: "#f0c878", color_background: "#fbf6eb", color_card: "#ffffff", color_text: "#2b1a1e", color_line: "#e6d9c3", font_heading: "Cormorant Garamond", font_body: "Lato", corner_style: "medium" } },'''
shutil.copy(p, p + ".bak-maroon")
open(p, "w", encoding="utf-8").write(s[:j] + new + s[j:])
print("updated SiteTheme.jsx")
