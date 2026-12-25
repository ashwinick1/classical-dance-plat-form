# Highlights the chosen theme preset in Admin -> Website settings.
# Run from frontend/src:  python3 highlight_preset.py
import shutil, os

p = "AdminApp.jsx"
s = open(p, encoding="utf-8").read()
orig = s

old_fn = '''function ThemePresets({ onPick }) {
  return (
    <div className="at-presets">
      {THEME_PRESETS.map((t) => (
        <button type="button" key={t.name} className="at-preset" onClick={() => onPick(t)}>
          <span className="at-preset-swatch">{t.swatch.map((c) => <i key={c} style={{ background: c }} />)}</span>
          <strong>{t.name}</strong>
          <small>{t.note}</small>
        </button>
      ))}
    </div>
  );
}'''
new_fn = '''function presetIsOn(t, values) {
  const v = values || {};
  const keys = Object.keys(t.values || {});
  if (!keys.length) return !PRESET_KEYS.some((k) => v[k]); // the original look = nothing customised
  return keys.every((k) => String(v[k] || "").toLowerCase() === String(t.values[k]).toLowerCase());
}

function ThemePresets({ onPick, values }) {
  return (
    <div className="at-presets">
      {THEME_PRESETS.map((t) => {
        const on = presetIsOn(t, values);
        return (
          <button type="button" key={t.name} className={"at-preset" + (on ? " on" : "")} aria-pressed={on} onClick={() => onPick(t)}>
            <span className="at-preset-swatch">{t.swatch.map((c) => <i key={c} style={{ background: c }} />)}</span>
            <strong>{t.name}</strong>
            <small>{t.note}</small>
            {on && <span className="at-preset-tag">Selected</span>}
          </button>
        );
      })}
    </div>
  );
}'''
if "presetIsOn" in s:
    print("AdminApp.jsx: already done")
elif old_fn not in s:
    print("Could not find ThemePresets in AdminApp.jsx - send me a screenshot of that function")
else:
    s = s.replace(old_fn, new_fn)
    a = "<ThemePresets onPick="
    if a not in s:
        print("Could not find <ThemePresets onPick=")
    else:
        s = s.replace(a, "<ThemePresets values={values} onPick=", 1)
        shutil.copy(p, p + ".bak-presethl")
        open(p, "w", encoding="utf-8").write(s)
        print("updated AdminApp.jsx")

css = "AdminTheme.css"
if os.path.exists(css):
    c = open(css, encoding="utf-8").read()
    if ".at-preset.on" in c:
        print("AdminTheme.css: already done")
    else:
        shutil.copy(css, css + ".bak-presethl")
        open(css, "a", encoding="utf-8").write('''
/* chosen theme preset */
.at-preset { position: relative; }
.at-preset.on { border: 2px solid #c9aa65; background: #fffaf1; box-shadow: 0 0 0 3px rgba(201,170,101,.28); padding: 11px; }
.at-preset-tag { position: absolute; top: 8px; right: 8px; background: #064b4b; color: #fff; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; }
''')
        print("updated AdminTheme.css")
else:
    print("AdminTheme.css not found - run this from frontend/src")
