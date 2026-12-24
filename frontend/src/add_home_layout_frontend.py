#!/usr/bin/env python3
"""Home page layout editor: reorder / hide sections, add Banner, Text, Image+text and Video sections,
and text + button on the home banner slides. Run from frontend/src. Safe to run twice (.bak-layout backups)."""
import re, shutil, sys

def load(p): return open(p, encoding="utf-8").read()
def save(p, s):
    shutil.copy(p, p + ".bak-layout")
    open(p, "w", encoding="utf-8").write(s)

# ------------------------------------------------------------ App.jsx
p = "App.jsx"; s = load(p)
if "useHomeLayout" in s:
    print("App.jsx already uses the layout.")
else:
    def rep(a, b):
        global s
        if s.count(a) != 1: sys.exit("Could not find this in App.jsx: " + a[:70] + "\nNothing changed.")
        s = s.replace(a, b)
    rep('import SiteFooter from "./SiteFooter";\n', 'import SiteFooter from "./SiteFooter";\nimport { useHomeLayout, layoutOrder, CustomSection, HlButton } from "./HomeLayout";\n')
    rep('      {current.linkUrl ? <Wrap to={current.linkUrl} className="hero-link">{image}</Wrap> : image}\n',
        '''      {current.linkUrl ? <Wrap to={current.linkUrl} className="hero-link">{image}</Wrap> : image}
      {(current.heading || current.text || current.buttonText) && (
        <div className={`hero-overlay ${current.textAlign || "left"} ${current.textTone || "light"}`}>
          <div className="hero-overlay-inner">
            {current.heading && <h2>{current.heading}</h2>}
            {current.text && <p>{current.text}</p>}
            <HlButton text={current.buttonText} url={current.buttonUrl} kind="primary" />
          </div>
        </div>
      )}
''')
    rep('''function HomePage() {
  const content = useHomeContent();
  const sec = content?.sections || {};
''', '''function HomePage() {
  const content = useHomeContent();
  const layout = useHomeLayout();
  const sec = content?.sections || {};
  const builtin = content ? {
    hero: <Hero banners={content.banners || []} />,
    quick_links: <QuickLinks items={sec.QUICK_LINK || []} />,
    marketplace: <HomeMarketplace market={content.market} settings={content.settings} />,
    dance_forms: <DanceForms items={sec.DANCE_FORM || []} content={content} />,
    events: <UpcomingEvents events={content.events || []} content={content} />,
    community: <Community items={sec.COMMUNITY || []} content={content} />,
    learn: <LearnExplore items={sec.LEARN || []} content={content} />,
  } : {};
''')
    old = '''      {content && (
        <>
          <Hero banners={content.banners || []} />
          <QuickLinks items={sec.QUICK_LINK || []} />
          <HomeMarketplace market={content.market} settings={content.settings} />
          <DanceForms items={sec.DANCE_FORM || []} content={content} />
          <UpcomingEvents events={content.events || []} content={content} />
          <Community items={sec.COMMUNITY || []} content={content} />
          <LearnExplore items={sec.LEARN || []} content={content} />
        </>
      )}'''
    new = '''      {content && layout && (
        <>
          {layoutOrder(layout).map((sc) =>
            sc.type === "BUILTIN"
              ? <React.Fragment key={sc.id}>{builtin[sc.builtinKey] || null}</React.Fragment>
              : <CustomSection key={sc.id} s={sc} />
          )}
        </>
      )}'''
    rep(old, new)
    save(p, s); print("App.jsx updated.")

# ------------------------------------------------------------ AdminApp.jsx
p = "AdminApp.jsx"; s = load(p)
if "function HomeLayoutManager" in s:
    print("AdminApp.jsx already has the layout editor.")
else:
    def rep(a, b):
        global s
        if s.count(a) != 1: sys.exit("Could not find this in AdminApp.jsx: " + a[:70] + "\nNothing changed.")
        s = s.replace(a, b)

    m = re.search(r'^import React[^\n]*\n', s, re.M)
    if not m: sys.exit("Could not find the React import in AdminApp.jsx.")
    s = s[:m.end()] + 'import { BUILTIN_SECTIONS, SECTION_TYPES } from "./HomeLayout";\n' + s[m.end():]

    rep('      { name: "linkUrl", label: "Link when clicked (optional)", type: "text", hint: "e.g. /events or https://..." },\n',
        '''      { name: "linkUrl", label: "Link when clicked (optional)", type: "text", hint: "e.g. /events or https://..." },
      { name: "heading", label: "Heading on the banner (optional)", type: "text" },
      { name: "text", label: "Text on the banner (optional)", type: "textarea" },
      { name: "buttonText", label: "Button text (optional)", type: "text", hint: "The button shows only when it has text and a link" },
      { name: "buttonUrl", label: "Button link", type: "text", hint: "e.g. /events or https://..." },
      { name: "textAlign", label: "Text position", type: "select", default: "left", options: [{ value: "left", label: "Left" }, { value: "center", label: "Centre" }, { value: "right", label: "Right" }] },
      { name: "textTone", label: "Text colour", type: "select", default: "light", options: [{ value: "light", label: "White text (for dark pictures)" }, { value: "dark", label: "Dark text (for light pictures)" }] },
''')

    pages = r'''/* ---------------- home page layout ---------------- */

const lBySort = (a, b) => (a.sortOrder - b.sortOrder) || (a.id - b.id);
const typeName = (t) => (SECTION_TYPES.find(([k]) => k === t) || [t, t])[1];
const builtinInfo = (key) => BUILTIN_SECTIONS.find(([k]) => k === key) || [key, key, "/admin"];

function HomeLayoutManager() {
  const call = useCall();
  const [rows, setRows] = React.useState(null);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const load = React.useCallback(() => call("/admin/content/homeSections").then((d) => setRows(d.items)).catch((e) => setError(e.message)), [call]);
  React.useEffect(() => { load(); }, [load]);

  const run = async (fn) => {
    setBusy(true); setError("");
    try { await fn(); await load(); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  const start = () => run(async () => {
    let order = 0;
    for (const [key, name] of BUILTIN_SECTIONS) {
      await call("/admin/content/homeSections", { method: "POST", body: { type: "BUILTIN", builtinKey: key, title: name, align: "left", theme: "light", imageSide: "left", sortOrder: ++order, isActive: true } });
    }
  });

  const move = (row, dir) => run(async () => {
    const list = [...rows].sort(lBySort);
    const i = list.findIndex((r) => r.id === row.id);
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    for (let k = 0; k < list.length; k++) {
      if (list[k].sortOrder !== k + 1) await call(`/admin/content/homeSections/${list[k].id}`, { method: "PUT", body: { sortOrder: k + 1 } });
    }
  });

  const toggle = (row) => run(() => call(`/admin/content/homeSections/${row.id}`, { method: "PUT", body: { isActive: !row.isActive } }));
  const remove = (row) => {
    if (!window.confirm(`Delete the section "${row.title || typeName(row.type)}"? This cannot be undone.`)) return;
    run(() => call(`/admin/content/homeSections/${row.id}`, { method: "DELETE" }));
  };

  const list = rows ? [...rows].sort(lBySort) : [];

  return (
    <>
      <div className="ad-head">
        <div>
          <h1 className="ad-h1">Home page layout</h1>
          <p className="ad-sub">Choose the order of the sections on the home page, hide the ones you don't want, and add new sections.</p>
        </div>
      </div>
      {error && <div className="ad-alert" role="alert">{error}</div>}
      {rows === null && !error && <p className="ad-sub">Loading...</p>}
      {rows && rows.length === 0 && (
        <div className="ad-empty">
          <p>The home page uses its built-in order. Start editing the layout to reorder, hide and add sections.</p>
          <button type="button" className="ad-btn gold" disabled={busy} onClick={start}>{busy ? "Loading..." : "Start editing the layout"}</button>
        </div>
      )}
      {rows && rows.length > 0 && (
        <>
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead><tr><th>Section</th><th>Status</th><th /></tr></thead>
              <tbody>
                {list.map((r, i) => {
                  const b = r.type === "BUILTIN" ? builtinInfo(r.builtinKey) : null;
                  return (
                    <tr key={r.id} className={r.isActive ? "" : "ad-muted"}>
                      <td>
                        <strong>{b ? b[1] : (r.title || typeName(r.type))}</strong>
                        <div className="ad-subtext">{b ? "Built-in section" : typeName(r.type)}</div>
                      </td>
                      <td><strong>{r.isActive ? "Showing" : "Hidden"}</strong></td>
                      <td className="ad-row-actions">
                        <button type="button" className="ad-btn small" disabled={busy || i === 0} onClick={() => move(r, -1)} aria-label="Move up">↑</button>
                        <button type="button" className="ad-btn small" disabled={busy || i === list.length - 1} onClick={() => move(r, 1)} aria-label="Move down">↓</button>
                        {b ? <Link className="ad-btn small" to={b[2]}>Edit content</Link> : <Link className="ad-btn small" to={`/admin/home-layout/${r.id}`}>Edit</Link>}
                        <button type="button" className="ad-btn small" disabled={busy} onClick={() => toggle(r)}>{r.isActive ? "Hide" : "Show"}</button>
                        {!b && <button type="button" className="ad-btn small danger" disabled={busy} onClick={() => remove(r)}>Delete</button>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <h2 className="ad-h2" style={{ marginTop: 28 }}>Add a section</h2>
          <div className="ad-types">
            {SECTION_TYPES.map(([key, name, text]) => (
              <Link key={key} className="ad-type" to={`/admin/home-layout/new/${key}`}>
                <strong>{name}</strong>
                <span>{text}</span>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}

const THEME_BG = [{ value: "light", label: "White" }, { value: "cream", label: "Cream" }, { value: "teal", label: "Teal (light text)" }, { value: "dark", label: "Dark (light text)" }];
const THEME_BANNER = [{ value: "teal", label: "White text (for dark pictures)" }, { value: "light", label: "Dark text (for light pictures)" }];
const ALIGN = [{ value: "left", label: "Left" }, { value: "center", label: "Centre" }, { value: "right", label: "Right" }];
const okUrl = (u) => (u.startsWith("/") && !u.startsWith("//")) || /^https?:\/\/\S+$/i.test(u);

function HomeSectionForm() {
  const call = useCall();
  const navigate = useNavigate();
  const { id, type: newType } = useParams();
  const [form, setForm] = React.useState(null);
  const [type, setType] = React.useState(newType || "");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    const blank = { title: "", subtitle: "", body: "", imageUrl: "", videoUrl: "", buttonText: "", buttonUrl: "", button2Text: "", button2Url: "", align: "left", theme: "light", imageSide: "left", height: "", isActive: true };
    if (!id) {
      if (!SECTION_TYPES.some(([k]) => k === newType)) { setError("Unknown section type."); return undefined; }
      setForm({ ...blank, theme: newType === "BANNER" ? "teal" : newType === "TEXT" ? "cream" : "light" });
      return undefined;
    }
    call("/admin/content/homeSections").then((d) => {
      if (!alive) return;
      const r = d.items.find((x) => String(x.id) === String(id));
      if (!r || r.type === "BUILTIN") { setError("Section not found."); return; }
      setType(r.type);
      setForm(Object.fromEntries(Object.keys(blank).map((k) => [k, r[k] ?? blank[k]])));
    }).catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [call, id, newType]);

  if (!form) {
    return <><h1 className="ad-h1">Section</h1>{error ? <div className="ad-alert">{error}</div> : <p className="ad-sub">Loading...</p>}<Link className="ad-btn" to="/admin/home-layout">Back</Link></>;
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const isBanner = type === "BANNER", isText = type === "TEXT", isSplit = type === "IMAGE_TEXT", isVideo = type === "VIDEO";

  const save = async (e) => {
    e.preventDefault();
    setError("");
    for (const [t, u, n] of [[form.buttonText, form.buttonUrl, "first button"], [form.button2Text, form.button2Url, "second button"]]) {
      if (t.trim() && !okUrl(u.trim())) { setError(`The ${n} needs a link that starts with / or https://`); return; }
    }
    if ((isBanner || isSplit) && !form.imageUrl) { setError("Please add a picture."); return; }
    if (isVideo && !form.videoUrl.trim()) { setError("Paste a YouTube, Vimeo or .mp4 video link."); return; }
    setBusy(true);
    try {
      const body = {
        type, title: form.title.trim() || null, subtitle: form.subtitle.trim() || null, body: form.body.trim() || null,
        imageUrl: form.imageUrl || null, videoUrl: form.videoUrl.trim() || null,
        buttonText: form.buttonText.trim() || null, buttonUrl: form.buttonUrl.trim() || null,
        button2Text: form.button2Text.trim() || null, button2Url: form.button2Url.trim() || null,
        align: form.align, theme: form.theme, imageSide: form.imageSide,
        height: isBanner && String(form.height).trim() ? Number(form.height) : null,
        isActive: form.isActive,
      };
      if (!id) {
        const d = await call("/admin/content/homeSections");
        body.sortOrder = d.items.reduce((m, r) => Math.max(m, r.sortOrder || 0), 0) + 1;
        await call("/admin/content/homeSections", { method: "POST", body });
      } else {
        await call(`/admin/content/homeSections/${id}`, { method: "PUT", body });
      }
      navigate("/admin/home-layout");
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const Field = ({ label, hint, children }) => (
    <label className="ad-field"><span className="ad-label">{label}</span>{children}{hint && <small>{hint}</small>}</label>
  );
  const buttons = (
    <>
      <Field label="Button text (optional)"><input type="text" value={form.buttonText} onChange={set("buttonText")} maxLength={60} /></Field>
      <Field label="Button link" hint="For example /events or https://..."><input type="text" value={form.buttonUrl} onChange={set("buttonUrl")} maxLength={500} /></Field>
      {!isSplit && <>
        <Field label="Second button text (optional)"><input type="text" value={form.button2Text} onChange={set("button2Text")} maxLength={60} /></Field>
        <Field label="Second button link"><input type="text" value={form.button2Url} onChange={set("button2Url")} maxLength={500} /></Field>
      </>}
    </>
  );

  return (
    <>
      <h1 className="ad-h1">{id ? "Edit" : "Add"} {typeName(type).toLowerCase()} section</h1>
      {error && <div className="ad-alert" role="alert">{error}</div>}
      <form className="ad-panel" onSubmit={save}>
        {(isBanner || isSplit) && (
          <div className="ad-field"><span className="ad-label">Picture *</span><ImageField value={form.imageUrl} onChange={(v) => setForm((f) => ({ ...f, imageUrl: v }))} /></div>
        )}
        <Field label={isBanner ? "Heading" : "Heading"}><input type="text" value={form.title} onChange={set("title")} maxLength={200} /></Field>
        {!isSplit && <Field label={isBanner ? "Text" : "Sub-heading"}><input type="text" value={form.subtitle} onChange={set("subtitle")} maxLength={300} /></Field>}
        {(isText || isSplit) && (
          <Field label="Text" hint="Leave an empty line between paragraphs"><textarea rows={6} value={form.body} onChange={set("body")} maxLength={4000} /></Field>
        )}
        {isVideo && <Field label="Video link *" hint="YouTube, Vimeo or a link ending in .mp4"><input type="text" value={form.videoUrl} onChange={set("videoUrl")} maxLength={500} /></Field>}
        {!isVideo && buttons}
        {isSplit && (
          <Field label="Picture side"><select value={form.imageSide} onChange={set("imageSide")}><option value="left">Left</option><option value="right">Right</option></select></Field>
        )}
        {!isSplit && <Field label="Text position"><select value={form.align} onChange={set("align")}>{ALIGN.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>}
        <Field label={isBanner ? "Text colour" : "Background"}>
          <select value={form.theme} onChange={set("theme")}>{(isBanner ? THEME_BANNER : THEME_BG).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
        </Field>
        {isBanner && <Field label="Height in pixels (optional)" hint="Between 200 and 800. Empty = 380"><input type="number" min="200" max="800" value={form.height} onChange={set("height")} /></Field>}
        <label className="ad-check"><input type="checkbox" checked={form.isActive} onChange={set("isActive")} /> Show on website</label>
        <div className="ad-actions">
          <Link className="ad-btn" to="/admin/home-layout">Cancel</Link>
          <button className="ad-btn gold" disabled={busy}>{busy ? "Saving..." : "Save section"}</button>
        </div>
      </form>
    </>
  );
}

'''
    m = re.search(r'/\* -+ dashboard -+ \*/', s)
    if not m: sys.exit("Could not find the dashboard marker in AdminApp.jsx.")
    s = s[:m.start()] + pages + s[m.start():]
    rep('          <span className="ad-group">Home page</span>\n', '          <span className="ad-group">Home page</span>\n          <NavLink to="/admin/home-layout">Home layout</NavLink>\n')
    rep('        <Route path="website-settings" element={<WebsiteSettings />} />',
        '        <Route path="website-settings" element={<WebsiteSettings />} />\n        <Route path="home-layout" element={<HomeLayoutManager />} />\n        <Route path="home-layout/new/:type" element={<HomeSectionForm />} />\n        <Route path="home-layout/:id" element={<HomeSectionForm />} />')
    save(p, s); print("AdminApp.jsx updated.")

# small CSS for the "Add a section" tiles (added to the layout stylesheet used by the admin too)
p = "AdminApp.css"
css = load(p)
if ".ad-types" not in css:
    css += "\n.ad-types { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 14px; }\n.ad-type { display: flex; flex-direction: column; gap: 6px; padding: 14px 16px; background: #fff; border: 1px solid #d8cdb0; border-radius: 10px; text-decoration: none; color: #1d2b2b; }\n.ad-type strong { color: #064b4b; }\n.ad-type span { font-size: .9rem; color: #4a5a5a; }\n.ad-type:hover { border-color: #c9aa65; }\n"
    save(p, css); print("AdminApp.css updated.")
print("Done.")
