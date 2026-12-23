#!/usr/bin/env python3
"""Makes both website headers use the menu from the backend, and adds Admin > Menu.
Run from frontend/src:  python3 add_menu_frontend.py      (safe to run twice; keeps .bak-menu backups)"""
import re, shutil, sys

def load(p): return open(p, encoding="utf-8").read()
def save(p, s):
    shutil.copy(p, p + ".bak-menu")
    open(p, "w", encoding="utf-8").write(s)
def sub1(s, pat, rep, what, flags=0):
    s2, n = re.subn(pat, lambda m: rep(m) if callable(rep) else rep, s, count=1, flags=flags)
    if n != 1: sys.exit("Could not find %s. Nothing was changed in this file." % what)
    return s2

# ---------------- App.jsx (home page header)
p = "App.jsx"; s = load(p)
if "MenuLinks" in s:
    print("App.jsx already uses the menu.")
else:
    s = sub1(s, r'(<div className="nav-links">)(.*?)(\s*</div>\s*\{user \? \()',
             lambda m: m.group(1) + '\n          <MenuLinks variant="home" onNavigate={closeMenu} />' + m.group(3), "the header links in App.jsx", re.S)
    s = sub1(s, r'import \{ SiteThemeProvider, SiteLogo \} from "\./SiteTheme";\n',
             lambda m: m.group(0) + 'import { MenuLinks } from "./SiteMenu";\n', "the SiteTheme import in App.jsx")
    save(p, s); print("App.jsx updated.")

# ---------------- SharedLayout.jsx (header on the other pages)
p = "SharedLayout.jsx"; s = load(p)
if "MenuLinks" in s:
    print("SharedLayout.jsx already uses the menu.")
else:
    s = sub1(s, r'(<div className="ev-nav-links">)(.*?)(\s*</div>\s*<div className="ev-nav-actions">)',
             lambda m: m.group(1) + '\n          <MenuLinks variant="page" onNavigate={close} />' + m.group(3), "the header links in SharedLayout.jsx", re.S)
    s = sub1(s, r'import \{ SiteLogo \} from "\./SiteTheme";\n',
             lambda m: m.group(0) + 'import { MenuLinks } from "./SiteMenu";\n', "the SiteTheme import in SharedLayout.jsx")
    save(p, s); print("SharedLayout.jsx updated.")

# ---------------- AdminApp.jsx (Admin > Menu)
p = "AdminApp.jsx"; s = load(p)
if "function MenuManager" in s:
    print("AdminApp.jsx already has the Menu pages.")
else:
    def rep(a, b):
        global s
        if s.count(a) != 1: sys.exit("Could not find this in AdminApp.jsx: " + a[:80] + "\nNothing was changed.")
        s = s.replace(a, b)

    rep('import "./AdminApp.css";', 'import { DEFAULT_MENU_TREE, PAGE_LINKS, SHOW_FOR } from "./SiteMenu";\nimport "./AdminApp.css";')

    pages = r'''/* ---------------- website menu ---------------- */

const bySort = (a, b) => (a.sortOrder - b.sortOrder) || (a.id - b.id);
const showForLabel = (v) => (SHOW_FOR.find(([k]) => k === v) || [v, v])[1];

function MenuManager() {
  const call = useCall();
  const [rows, setRows] = React.useState(null);
  const [error, setError] = React.useState("");
  const [info, setInfo] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const load = React.useCallback(() => {
    return call("/admin/content/menuItems").then((d) => setRows(d.items)).catch((e) => setError(e.message));
  }, [call]);
  React.useEffect(() => { load(); }, [load]);

  const run = async (fn) => {
    setBusy(true); setError(""); setInfo("");
    try { await fn(); await load(); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  const siblings = (row) => rows.filter((r) => (r.parentId || null) === (row.parentId || null)).sort(bySort);

  const move = (row, dir) => run(async () => {
    const list = siblings(row);
    const i = list.findIndex((r) => r.id === row.id);
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    for (let k = 0; k < list.length; k++) {
      if (list[k].sortOrder !== k + 1) await call(`/admin/content/menuItems/${list[k].id}`, { method: "PUT", body: { sortOrder: k + 1 } });
    }
  });

  const toggle = (row) => run(() => call(`/admin/content/menuItems/${row.id}`, { method: "PUT", body: { isActive: !row.isActive } }));

  const remove = (row) => {
    const kids = rows.filter((r) => r.parentId === row.id);
    const msg = kids.length ? `Delete "${row.label}" and its ${kids.length} dropdown links? This cannot be undone.` : `Delete "${row.label}"? This cannot be undone.`;
    if (!window.confirm(msg)) return;
    run(async () => {
      for (const k of kids) await call(`/admin/content/menuItems/${k.id}`, { method: "DELETE" });
      await call(`/admin/content/menuItems/${row.id}`, { method: "DELETE" });
    });
  };

  const loadDefaults = () => run(async () => {
    let order = 0;
    for (const t of DEFAULT_MENU_TREE) {
      const res = await call("/admin/content/menuItems", { method: "POST", body: { label: t.label, url: t.url, showFor: t.showFor, parentId: null, newTab: false, isActive: true, sortOrder: ++order } });
      let k = 0;
      for (const c of t.children || []) {
        await call("/admin/content/menuItems", { method: "POST", body: { label: c.label, url: c.url, showFor: c.showFor, parentId: res.item.id, newTab: false, isActive: true, sortOrder: ++k } });
      }
    }
    setInfo("The default menu is loaded. Edit it below.");
  });

  const Row = ({ row, level }) => {
    const list = siblings(row);
    const i = list.findIndex((r) => r.id === row.id);
    return (
      <tr className={row.isActive ? "" : "ad-muted"}>
        <td style={{ paddingLeft: 12 + level * 28 }}>
          <strong>{level ? "↳ " : ""}{row.label}</strong>
          <div className="ad-subtext">{row.url}{row.newTab ? " · opens in a new tab" : ""}</div>
        </td>
        <td>{showForLabel(row.showFor)}</td>
        <td><strong>{row.isActive ? "Showing" : "Hidden"}</strong></td>
        <td className="ad-row-actions">
          <button type="button" className="ad-btn small" disabled={busy || i === 0} onClick={() => move(row, -1)} aria-label={`Move ${row.label} up`}>↑</button>
          <button type="button" className="ad-btn small" disabled={busy || i === list.length - 1} onClick={() => move(row, 1)} aria-label={`Move ${row.label} down`}>↓</button>
          <Link className="ad-btn small" to={`/admin/menu/${row.id}`}>Edit</Link>
          {!level && <Link className="ad-btn small" to={`/admin/menu/new/${row.id}`}>Add dropdown link</Link>}
          <button type="button" className="ad-btn small" disabled={busy} onClick={() => toggle(row)}>{row.isActive ? "Hide" : "Show"}</button>
          <button type="button" className="ad-btn small danger" disabled={busy} onClick={() => remove(row)}>Delete</button>
        </td>
      </tr>
    );
  };

  const tops = rows ? rows.filter((r) => !r.parentId).sort(bySort) : [];

  return (
    <>
      <div className="ad-head">
        <div>
          <h1 className="ad-h1">Menu</h1>
          <p className="ad-sub">The links in the website header. Add a dropdown link to a main link to make a dropdown. Changes appear on the website as soon as you save.</p>
        </div>
        <Link className="ad-btn gold" to="/admin/menu/new">+ Add link</Link>
      </div>
      {error && <div className="ad-alert" role="alert">{error}</div>}
      {info && <div className="ad-ok">{info}</div>}
      {rows === null && !error && <p className="ad-sub">Loading...</p>}
      {rows && rows.length === 0 && (
        <div className="ad-empty">
          <p>No menu saved yet, so the website shows its built-in menu.</p>
          <button type="button" className="ad-btn gold" disabled={busy} onClick={loadDefaults}>{busy ? "Loading..." : "Load the default menu to edit it"}</button>
        </div>
      )}
      {rows && rows.length > 0 && (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th>Link</th><th>Shown to</th><th>Status</th><th /></tr></thead>
            <tbody>
              {tops.map((t) => (
                <React.Fragment key={t.id}>
                  <Row row={t} level={0} />
                  {rows.filter((r) => r.parentId === t.id).sort(bySort).map((c) => <Row key={c.id} row={c} level={1} />)}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function MenuItemForm() {
  const call = useCall();
  const navigate = useNavigate();
  const { id, parentId } = useParams();
  const isNew = !id;
  const [rows, setRows] = React.useState(null);
  const [form, setForm] = React.useState(null);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    call("/admin/content/menuItems")
      .then((d) => {
        if (!alive) return;
        setRows(d.items);
        if (isNew) {
          setForm({ label: "", url: "", parentId: parentId ? String(parentId) : "", showFor: "all", newTab: false, isActive: true });
        } else {
          const r = d.items.find((x) => String(x.id) === String(id));
          if (!r) { setError("Menu link not found."); return; }
          setForm({ label: r.label, url: r.url, parentId: r.parentId ? String(r.parentId) : "", showFor: r.showFor, newTab: !!r.newTab, isActive: r.isActive !== false });
        }
      })
      .catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [call, id, isNew, parentId]);

  if (!form) {
    return (
      <>
        <h1 className="ad-h1">{isNew ? "Add menu link" : "Edit menu link"}</h1>
        {error ? <div className="ad-alert">{error}</div> : <p className="ad-sub">Loading...</p>}
        <Link className="ad-btn" to="/admin/menu">Back to menu</Link>
      </>
    );
  }

  const hasKids = !isNew && rows.some((r) => r.parentId === Number(id));
  const parents = rows.filter((r) => !r.parentId && String(r.id) !== String(id)).sort(bySort);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const quick = PAGE_LINKS.find(([u]) => u === form.url) ? form.url : "";

  const save = async (e) => {
    e.preventDefault();
    setError("");
    const label = form.label.trim();
    const url = form.url.trim();
    if (label.length < 1 || label.length > 60) { setError("Enter the link name (up to 60 characters)."); return; }
    if (!((url.startsWith("/") && !url.startsWith("//")) || /^https?:\/\/\S+$/i.test(url))) { setError("The address must start with / (a page on this website) or https://"); return; }
    setBusy(true);
    try {
      const siblingsOf = rows.filter((r) => (r.parentId ? String(r.parentId) : "") === form.parentId);
      const body = { label, url, parentId: form.parentId ? Number(form.parentId) : null, showFor: form.showFor, newTab: form.newTab, isActive: form.isActive };
      if (isNew) body.sortOrder = siblingsOf.reduce((m, r) => Math.max(m, r.sortOrder || 0), 0) + 1;
      if (isNew) await call("/admin/content/menuItems", { method: "POST", body });
      else await call(`/admin/content/menuItems/${id}`, { method: "PUT", body });
      navigate("/admin/menu");
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <>
      <h1 className="ad-h1">{isNew ? "Add menu link" : "Edit menu link"}</h1>
      {error && <div className="ad-alert" role="alert">{error}</div>}
      <form className="ad-panel" onSubmit={save}>
        <label className="ad-field"><span className="ad-label">Link name *</span>
          <input type="text" value={form.label} onChange={set("label")} maxLength={60} placeholder="For example, Events" />
        </label>
        <label className="ad-field"><span className="ad-label">Go to a page</span>
          <select value={quick} onChange={(e) => e.target.value && setForm((f) => ({ ...f, url: e.target.value }))}>
            <option value="">Other address (type below)</option>
            {PAGE_LINKS.map(([u, l]) => <option key={u} value={u}>{l}  ({u})</option>)}
          </select>
        </label>
        <label className="ad-field"><span className="ad-label">Address *</span>
          <input type="text" value={form.url} onChange={set("url")} maxLength={300} placeholder="/events or https://example.com" />
          <small>Use / for a page on this website, for example /events. Use https:// for another website.</small>
        </label>
        <label className="ad-field"><span className="ad-label">Place in menu</span>
          <select value={form.parentId} onChange={set("parentId")} disabled={hasKids}>
            <option value="">Main menu</option>
            {parents.map((p) => <option key={p.id} value={p.id}>Dropdown under: {p.label}</option>)}
          </select>
          {hasKids && <small>This link has dropdown links, so it stays in the main menu.</small>}
        </label>
        <label className="ad-field"><span className="ad-label">Shown to</span>
          <select value={form.showFor} onChange={set("showFor")}>
            {SHOW_FOR.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label className="ad-check"><input type="checkbox" checked={form.newTab} onChange={set("newTab")} /> Open in a new tab</label>
        <label className="ad-check"><input type="checkbox" checked={form.isActive} onChange={set("isActive")} /> Show on website</label>
        <div className="ad-actions">
          <Link className="ad-btn" to="/admin/menu">Cancel</Link>
          <button className="ad-btn gold" disabled={busy}>{busy ? "Saving..." : "Save link"}</button>
        </div>
      </form>
    </>
  );
}

'''
    m = re.search(r'/\* -+ dashboard -+ \*/', s)
    if not m: sys.exit("Could not find the dashboard marker in AdminApp.jsx")
    s = s[:m.start()] + pages + s[m.start():]
    rep('          <NavLink to="/admin/website-settings">Website settings</NavLink>\n',
        '          <NavLink to="/admin/website-settings">Website settings</NavLink>\n          <NavLink to="/admin/menu">Menu</NavLink>\n')
    rep('        <Route path="website-settings" element={<WebsiteSettings />} />',
        '        <Route path="website-settings" element={<WebsiteSettings />} />\n        <Route path="menu" element={<MenuManager />} />\n        <Route path="menu/new" element={<MenuItemForm />} />\n        <Route path="menu/new/:parentId" element={<MenuItemForm />} />\n        <Route path="menu/:id" element={<MenuItemForm />} />')
    save(p, s); print("AdminApp.jsx updated.")
print("Done.")
