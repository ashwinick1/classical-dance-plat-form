#!/usr/bin/env python3
"""Adds the theme options to Admin > Website settings.
Run from frontend/src:  python3 add_theme_options_admin.py     (safe to run twice)"""
import shutil, sys

p = "AdminApp.jsx"
s = open(p, encoding="utf-8").read()
if "ThemePresets" in s:
    print("AdminApp.jsx already has the theme options."); sys.exit()

def rep(a, b):
    global s
    if s.count(a) != 1: sys.exit("Could not find this in AdminApp.jsx: " + a[:80] + "\nNothing was changed.")
    s = s.replace(a, b)

rep('import { THEME_COLORS, THEME_KEYS, HEX, contrastRatio, useSiteTheme } from "./SiteTheme";',
    'import { THEME_COLORS, THEME_KEYS, THEME_NUMBERS, THEME_CHOICES, THEME_PRESETS, PRESET_KEYS, ensureFonts, HEX, contrastRatio, useSiteTheme } from "./SiteTheme";')

components = '''function NumberField({ spec, value, onChange }) {
  const has = value !== "" && value !== undefined && value !== null;
  const current = has ? Number(value) : spec.def;
  return (
    <div className="at-row">
      <div className="at-info">
        <strong>{spec.label}</strong>
        <small>{spec.help || `${spec.min} to ${spec.max} px`}</small>
      </div>
      <input className="at-range" type="range" min={spec.min} max={spec.max} value={Math.min(spec.max, Math.max(spec.min, current))} onChange={(e) => onChange(e.target.value)} aria-label={spec.label} />
      <input className="at-num" type="number" min={spec.min} max={spec.max} value={has ? value : ""} placeholder={String(spec.def)} onChange={(e) => onChange(e.target.value)} aria-label={`${spec.label} in pixels`} />
      <span className="at-unit">px</span>
      <button type="button" className="ad-btn small" disabled={!has} onClick={() => onChange("")}>{has ? "Reset" : "Default"}</button>
    </div>
  );
}

function ChoiceField({ spec, value, onChange }) {
  return (
    <div className="at-row">
      <div className="at-info">
        <strong>{spec.label}</strong>
        <small>{spec.help}</small>
      </div>
      <select className="at-select" value={value || ""} onChange={(e) => onChange(e.target.value)} aria-label={spec.label}>
        <option value="">Default (as designed)</option>
        {spec.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}

function ThemePresets({ onPick }) {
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
}

'''
rep("function WebsiteSettings() {", components + "function WebsiteSettings() {")

# presets at the top
rep('          <h2>Logo &amp; favicon</h2>\n',
    '''          <h2>Theme presets</h2>
          <p className="ad-sub">Pick a ready-made look. It sets colours, fonts, corners and shadow. Your logo and sizes stay. You can still change anything below, and nothing changes on the website until you save.</p>
          <ThemePresets onPick={(t) => { setValues((p) => ({ ...Object.fromEntries(Object.entries(p).filter(([k]) => !PRESET_KEYS.includes(k))), ...t.values })); setSaved(false); }} />

          <h2>Logo &amp; favicon</h2>
''')

# logo sizes + banner, before colours
rep('          <h2>Brand colours</h2>\n',
    '''          <h2>Logo size</h2>
          <p className="ad-sub">Make a small logo bigger or a large one smaller. Empty means the built-in size.</p>
          {THEME_NUMBERS.filter((n) => n.key.includes("logo")).map((spec) => (
            <NumberField key={spec.key} spec={spec} value={values[spec.key] || ""} onChange={set(spec.key)} />
          ))}

          <h2>Home banner</h2>
          <p className="ad-sub">Size and fit of the big picture at the top of the home page. The picture itself is set in Home banner.</p>
          {THEME_NUMBERS.filter((n) => n.key.startsWith("hero")).map((spec) => (
            <NumberField key={spec.key} spec={spec} value={values[spec.key] || ""} onChange={set(spec.key)} />
          ))}
          {THEME_CHOICES.filter((c) => c.key.startsWith("hero")).map((spec) => (
            <ChoiceField key={spec.key} spec={spec} value={values[spec.key] || ""} onChange={set(spec.key)} />
          ))}

          <h2>Brand colours</h2>
''')

# fonts and shape after the colours
rep('          {warnings.map((w) => <div className="ad-alert" key={w}>{w}</div>)}\n',
    '''          <h2>Fonts and shape</h2>
          <p className="ad-sub">Fonts load from Google Fonts. These settings do not change this admin panel.</p>
          {THEME_CHOICES.filter((c) => !c.key.startsWith("hero")).map((spec) => (
            <ChoiceField key={spec.key} spec={spec} value={values[spec.key] || ""} onChange={set(spec.key)} />
          ))}

          {warnings.map((w) => <div className="ad-alert" key={w}>{w}</div>)}
''')

# validation of numbers before saving
rep('    if (bad) { setError(`${bad.label} must be a code like #064b4b.`); return; }\n',
    '''    if (bad) { setError(`${bad.label} must be a code like #064b4b.`); return; }
    const badNum = THEME_NUMBERS.find((n) => values[n.key] && !(/^\\d{1,4}$/.test(String(values[n.key])) && Number(values[n.key]) >= n.min && Number(values[n.key]) <= n.max));
    if (badNum) { setError(`${badNum.label} must be a whole number from ${badNum.min} to ${badNum.max}.`); return; }
''')

# fonts must load in the preview (this hook must come before the early return)
rep("  if (!values) {\n    return (\n      <>\n        <h1 className=\"ad-h1\">Website settings</h1>",
    "  React.useEffect(() => {\n    if (values) ensureFonts(values);\n    return () => { try { ensureFonts(JSON.parse(localStorage.getItem(\"cdp_theme\") || \"{}\")); } catch { /* ignore */ } };\n  }, [values]);\n\n  if (!values) {\n    return (\n      <>\n        <h1 className=\"ad-h1\">Website settings</h1>")

# fonts must load in the preview too
rep('  const logo = values.site_logo_url || "";\n',
    '''  const logo = values.site_logo_url || "";
  const RADIUS = { sharp: 0, small: 6, medium: 14, large: 24 };
  const SHADOW = { none: "none", soft: "0 6px 18px rgba(0,0,0,.08)", strong: "0 12px 32px rgba(0,0,0,.22)" };
  const radius = RADIUS[values.corner_style] ?? 8;
  const shadow = SHADOW[values.card_shadow] || "none";
  const logoPx = Math.round(Math.min(160, Math.max(24, Number(values.logo_height) || 58)) * 0.55);
  const heroPx = Math.round((Number(values.hero_height) || 430) * 0.22);
''')

# preview reacts to the new options
rep('<div className="at-preview" style={{ background: c.color_background, color: c.color_text, borderColor: c.color_line }}>',
    """<div className="at-preview" style={{ background: c.color_background, color: c.color_text, borderColor: c.color_line, fontFamily: values.font_body ? `'${values.font_body}', sans-serif` : undefined, borderRadius: radius }}>""")
rep('{logo ? <img src={logo} alt="" /> :', '{logo ? <img src={logo} alt="" style={{ height: logoPx, maxHeight: "none", maxWidth: 200 }} /> :')
rep('            <div className="at-body">\n',
    '''            <div className="at-hero" style={{ height: heroPx, background: c.color_primary }}>
              <span>Home banner, {Number(values.hero_height) || "automatic"}{values.hero_height ? " px" : ""}</span>
            </div>
            <div className="at-body">
''')
rep('<h3 style={{ color: c.color_primary }}>', """<h3 style={{ color: c.color_primary, fontFamily: values.font_heading ? `'${values.font_heading}', serif` : undefined }}>""")
rep('<div className="at-card" style={{ background: c.color_card, borderColor: c.color_line }}>',
    '<div className="at-card" style={{ background: c.color_card, borderColor: c.color_line, borderRadius: radius, boxShadow: shadow }}>')
rep('<button type="button" style={{ background: c.color_primary, color: "#fff" }}>',
    '<button type="button" style={{ background: c.color_primary, color: "#fff", borderRadius: radius }}>')
rep('<button type="button" style={{ background: `linear-gradient(${c.color_secondary_light}, ${c.color_secondary})`, color: c.color_primary }}>',
    '<button type="button" style={{ background: `linear-gradient(${c.color_secondary_light}, ${c.color_secondary})`, color: c.color_primary, borderRadius: radius }}>')
shutil.copy(p, p + ".bak-theme")
open(p, "w", encoding="utf-8").write(s)

# styles for the new controls (appended to AdminTheme.css)
css = "AdminTheme.css"
try:
    c = open(css, encoding="utf-8").read()
except FileNotFoundError:
    c = None
if c is not None and ".at-presets" not in c:
    c += """
/* theme presets and sliders */
.at-presets { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 12px; margin: 8px 0 6px; }
.at-preset { display: grid; gap: 4px; padding: 12px; border: 1px solid #cfc7b2; border-radius: 10px; background: #fff; text-align: left; cursor: pointer; font: inherit; }
.at-preset:hover { border-color: #c9aa65; }
.at-preset:focus-visible { outline: 2px solid #c9aa65; outline-offset: 2px; }
.at-preset small { color: #6b7a75; }
.at-preset-swatch { display: flex; gap: 0; height: 22px; border-radius: 6px; overflow: hidden; border: 1px solid #e3d9c0; }
.at-preset-swatch i { flex: 1; }
.at-range { flex: 1 1 140px; min-width: 120px; accent-color: #064b4b; }
.at-num { width: 78px; padding: 8px 10px; border: 1px solid #cfc7b2; border-radius: 8px; }
.at-unit { color: #6b7a75; }
.at-select { min-width: 220px; padding: 8px 10px; border: 1px solid #cfc7b2; border-radius: 8px; background: #fff; font: inherit; }
.at-hero { display: grid; place-items: center; color: #fff; font-size: 12px; opacity: .92; }
"""
    shutil.copy(css, css + ".bak-theme")
    open(css, "w", encoding="utf-8").write(c)
    print("AdminTheme.css updated.")
elif c is None:
    print("AdminTheme.css not found here - skipped the styles. Run this script from frontend/src.")
print("Done. AdminApp.jsx updated.")
