#!/usr/bin/env python3
"""Top home banner: Height (computer), Height (phone) and Width also on the Home banner edit pages,
linked to Website settings (same settings, change them in either place).
Run from frontend/src. Safe to run twice (.bak-herow)."""
import shutil, sys

def edit(p, pairs, marker):
    s = open(p, encoding="utf-8").read()
    if marker in s:
        print(p, "already done."); return
    for a, b in pairs:
        if s.count(a) != 1: sys.exit("Could not find this in %s (or it appears twice): %s\nNothing changed." % (p, a[:90]))
        s = s.replace(a, b)
    shutil.copy(p, p + ".bak-herow")
    open(p, "w", encoding="utf-8").write(s)
    print(p, "updated.")

edit("SiteTheme.jsx", [
    ('  { key: "hero_height_mobile", label: "Home banner height (phone)", min: 140, max: 600, def: 260, help: "Empty = automatic height" },\n',
     '  { key: "hero_height_mobile", label: "Home banner height (phone)", min: 140, max: 600, def: 260, help: "Empty = automatic height" },\n'
     '  { key: "hero_max_width", label: "Home banner width (computer)", min: 400, max: 2400, def: 1400, help: "Empty = full width. A narrower banner is centred" },\n'),
    ('  if (hm) css.push(`@media (max-width:700px){.hero-banner{height:${hm}px!important}}`);\n',
     '  if (hm) css.push(`@media (max-width:700px){.hero-banner{height:${hm}px!important}}`);\n'
     '  const hw = whole(settings, "hero_max_width");\n'
     '  if (hw) css.push(`@media (min-width:701px){.hero-banner{max-width:${hw}px!important;margin-left:auto!important;margin-right:auto!important}}`);\n'),
], "hero_max_width")

PANEL = '''function HeroSizePanel() {
  const call = useCall();
  const { update } = useSiteTheme();
  const specs = THEME_NUMBERS.filter((n) => n.key.startsWith("hero"));
  const [values, setValues] = React.useState(null);
  const [msg, setMsg] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  React.useEffect(() => {
    call("/admin/settings")
      .then((d) => setValues(Object.fromEntries(specs.map((s) => [s.key, d.settings[s.key] || ""]))))
      .catch((e) => setMsg(e.message));
  }, [call]);
  const save = async () => {
    setMsg("");
    for (const s of specs) {
      const v = values[s.key];
      if (v && !(/^\\d{1,4}$/.test(String(v)) && Number(v) >= s.min && Number(v) <= s.max)) { setMsg(`${s.label} must be between ${s.min} and ${s.max}`); return; }
    }
    setBusy(true);
    try {
      const d = await call("/admin/settings", { method: "PUT", body: Object.fromEntries(specs.map((s) => [s.key, values[s.key] || ""])) });
      setValues(Object.fromEntries(specs.map((s) => [s.key, d.settings[s.key] || ""])));
      update(d.settings);
      setMsg("Saved ✓ The website uses the new size now.");
    } catch (err) { setMsg(err.message); } finally { setBusy(false); }
  };
  if (!values) return msg ? <div className="ad-alert" role="alert">{msg}</div> : null;
  return (
    <div className="ad-panel" style={{ marginBottom: 18 }}>
      <h2 className="ad-h2">Banner size</h2>
      <p className="ad-sub">Height and width of the banner at the top of the home page. These are the same sizes as in Website settings: change them in either place and both stay in step. Empty = automatic.</p>
      {specs.map((s) => (
        <div className="ad-field" key={s.key}>
          <span className="ad-label">{s.label}</span>
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <input type="range" min={s.min} max={s.max} value={Math.min(s.max, Math.max(s.min, Number(values[s.key]) || s.def))} onChange={(e) => setValues({ ...values, [s.key]: e.target.value })} aria-label={s.label} style={{ flex: "1 1 160px", minWidth: 120, accentColor: "#064b4b" }} />
            <input type="number" min={s.min} max={s.max} value={values[s.key] || ""} placeholder={String(s.def)} onChange={(e) => setValues({ ...values, [s.key]: e.target.value })} style={{ width: 90 }} aria-label={s.label + " in px"} />
            <span>px</span>
            {values[s.key] && <button type="button" className="ad-btn small" onClick={() => setValues({ ...values, [s.key]: "" })}>Automatic</button>}
          </div>
          {s.help && <small>{s.help}</small>}
        </div>
      ))}
      <div className="ad-actions">
        {msg && <span className={msg.startsWith("Saved") ? "ad-ok" : "ad-alert"} role="status">{msg}</span>}
        <button type="button" className="ad-btn gold" disabled={busy} onClick={save}>{busy ? "Saving..." : "Save banner size"}</button>
      </div>
    </div>
  );
}

function WebsiteSettings() {'''

edit("AdminApp.jsx", [
    ("function WebsiteSettings() {", PANEL),
    ("element={<Manager key={s.path} cfg={s} />} />",
     "element={<>{s.path === \"banners\" && <HeroSizePanel />}<Manager key={s.path} cfg={s} /></>} />"),
    ("path={`${c.path}/new`} element={<ItemPage key={`${c.path}-new`} cfg={c} />} />",
     "path={`${c.path}/new`} element={<>{c.path === \"banners\" && <HeroSizePanel />}<ItemPage key={`${c.path}-new`} cfg={c} /></>} />"),
    ("path={`${c.path}/:id`} element={<ItemPage key={`${c.path}-edit`} cfg={c} />} />",
     "path={`${c.path}/:id`} element={<>{c.path === \"banners\" && <HeroSizePanel />}<ItemPage key={`${c.path}-edit`} cfg={c} /></>} />"),
], "function HeroSizePanel")
