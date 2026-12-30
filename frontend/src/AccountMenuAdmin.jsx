import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "./api";
import { useAuth } from "./AuthContext";
import { ACCOUNT_ICONS } from "./Account";

const SHOW = [["all", "Everyone who is logged in"], ["vendor", "Vendors only"], ["admin", "Admins only"]];
const SHOW_TEXT = Object.fromEntries(SHOW);
const PAGES = [
  ["/account", "My Dashboard"], ["/account/profile", "My Profile"], ["/account/bookings", "My Event Bookings"],
  ["/account/registrations", "My Event Registrations"], ["/account/orders", "My Orders / Products"], ["/wishlist", "My Wishlist"],
  ["/cart", "My Cart"], ["/events", "Events"], ["/marketplace", "Marketplace"], ["/artists", "Artists"], ["/dashboard", "Vendor dashboard"],
  ["/join-artist", "Join as an Artist"],
];

function useCall() {
  const { token, logout } = useAuth();
  return React.useCallback(async (path, opts = {}) => {
    try { return await api(path, { ...opts, token }); }
    catch (e) { if (e && e.status === 401) logout(); throw e; }
  }, [token, logout]);
}

export function AccountMenuManager() {
  const call = useCall();
  const [rows, setRows] = React.useState(null);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const load = React.useCallback(() => call("/admin/account-menu").then((d) => setRows(d.items)).catch((e) => setError(e.message)), [call]);
  React.useEffect(() => { load(); }, [load]);

  const run = async (fn) => {
    setBusy(true); setError("");
    try { await fn(); await load(); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const move = (row, dir) => run(async () => {
    const list = [...rows];
    const i = list.findIndex((r) => r.id === row.id);
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    for (let k = 0; k < list.length; k++) {
      if (list[k].sortOrder !== k + 1) await call(`/admin/account-menu/${list[k].id}`, { method: "PUT", body: { sortOrder: k + 1 } });
    }
  });
  const toggle = (row) => run(() => call(`/admin/account-menu/${row.id}`, { method: "PUT", body: { isActive: !row.isActive } }));
  const remove = (row) => { if (window.confirm(`Remove "${row.label}" from the My Account menu?`)) run(() => call(`/admin/account-menu/${row.id}`, { method: "DELETE" })); };

  return (
    <div>
      <div className="ad-head">
        <div>
          <h1 className="ad-h1">Account menu</h1>
          <p className="ad-sub">The list people see on the left of their My Account page.</p>
        </div>
        <Link to="/admin/account-menu/new" className="ad-btn gold">Add menu item</Link>
      </div>
      {error && <div className="ad-alert" role="alert">{error}</div>}
      {!rows ? <p>Loading...</p> : rows.length === 0 ? (
        <div className="ad-empty">
          <p>No custom menu yet, so the standard menu is shown on the website.</p>
          <button type="button" className="ad-btn gold" disabled={busy} onClick={() => run(() => call("/admin/account-menu/load-defaults", { method: "POST" }))}>Load the standard menu to edit it</button>
        </div>
      ) : (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th>Order</th><th>Name</th><th>Page</th><th>Seen by</th><th>Shown</th><th /></tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.id} className={r.isActive ? "" : "off"}>
                  <td className="ad-row-actions" style={{ textAlign: "left" }}>
                    <button type="button" className="ad-btn small" disabled={busy || i === 0} onClick={() => move(r, -1)} aria-label="Move up">▲</button>
                    <button type="button" className="ad-btn small" disabled={busy || i === rows.length - 1} onClick={() => move(r, 1)} aria-label="Move down">▼</button>
                  </td>
                  <td><strong>{r.label}</strong></td>
                  <td>{r.url}</td>
                  <td>{SHOW_TEXT[r.showFor] || r.showFor}</td>
                  <td><button type="button" className={`ad-pill ${r.isActive ? "on" : ""}`} disabled={busy} onClick={() => toggle(r)}>{r.isActive ? "Shown" : "Hidden"}</button></td>
                  <td className="ad-row-actions">
                    <Link to={`/admin/account-menu/${r.id}`} className="ad-btn small">Edit</Link>
                    <button type="button" className="ad-btn small danger" disabled={busy} onClick={() => remove(r)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AccountMenuForm() {
  const { id } = useParams();
  const call = useCall();
  const navigate = useNavigate();
  const [f, setF] = React.useState(id ? null : { label: "", url: "", icon: "link", showFor: "all", newTab: false, isActive: true });
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (!id) return;
    call("/admin/account-menu").then((d) => {
      const row = d.items.find((x) => String(x.id) === String(id));
      if (row) setF(row); else setError("This menu item was not found.");
    }).catch((e) => setError(e.message));
  }, [id, call]);

  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const body = { label: f.label, url: f.url, icon: f.icon, showFor: f.showFor, newTab: f.newTab, isActive: f.isActive };
      await call(id ? `/admin/account-menu/${id}` : "/admin/account-menu", { method: id ? "PUT" : "POST", body });
      navigate("/admin/account-menu");
    } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <div>
      <h1 className="ad-h1">{id ? "Edit menu item" : "Add menu item"}</h1>
      {error && <div className="ad-alert" role="alert">{error}</div>}
      {!f ? (error ? null : <p>Loading...</p>) : (
        <form className="ad-panel" onSubmit={save}>
          <div className="ad-field">
            <label className="ad-label" htmlFor="am-label">Name</label>
            <input id="am-label" type="text" value={f.label} maxLength={60} onChange={(e) => set("label", e.target.value)} />
          </div>
          <div className="ad-field">
            <label className="ad-label" htmlFor="am-pick">Pick a page</label>
            <select id="am-pick" value="" onChange={(e) => e.target.value && set("url", e.target.value)}>
              <option value="">Choose a page...</option>
              {PAGES.map(([u, n]) => <option key={u} value={u}>{n} ({u})</option>)}
            </select>
          </div>
          <div className="ad-field">
            <label className="ad-label" htmlFor="am-url">Page address</label>
            <input id="am-url" type="text" value={f.url} maxLength={300} placeholder="/events or https://..." onChange={(e) => set("url", e.target.value)} />
          </div>
          <div className="ad-field">
            <label className="ad-label" htmlFor="am-icon">Icon</label>
            <select id="am-icon" value={f.icon} onChange={(e) => set("icon", e.target.value)}>
              {Object.entries(ACCOUNT_ICONS).map(([k, [name]]) => <option key={k} value={k}>{name}</option>)}
            </select>
          </div>
          <div className="ad-field">
            <label className="ad-label" htmlFor="am-show">Seen by</label>
            <select id="am-show" value={f.showFor} onChange={(e) => set("showFor", e.target.value)}>
              {SHOW.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
            </select>
          </div>
          <div className="ad-field"><label className="ad-check"><input type="checkbox" checked={f.newTab} onChange={(e) => set("newTab", e.target.checked)} /> Open in a new tab</label></div>
          <div className="ad-field"><label className="ad-check"><input type="checkbox" checked={f.isActive} onChange={(e) => set("isActive", e.target.checked)} /> Show on the website</label></div>
          <div className="ad-actions">
            <Link to="/admin/account-menu" className="ad-btn">Cancel</Link>
            <button type="submit" className="ad-btn gold" disabled={busy}>{busy ? "Saving..." : "Save"}</button>
          </div>
        </form>
      )}
    </div>
  );
}
