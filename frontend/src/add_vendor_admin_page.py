#!/usr/bin/env python3
"""Adds the 'Vendor accounts' page to the admin panel (frontend/src/AdminApp.jsx).
Run from frontend/src:  python3 add_vendor_admin_page.py     (safe to run twice)"""
import shutil, sys
p = "AdminApp.jsx"
s = open(p, encoding="utf-8").read()
if "function VendorAccounts" in s:
    print("Already applied - nothing to do."); sys.exit()
def rep(a, b):
    global s
    if s.count(a) != 1: sys.exit("Could not find this in AdminApp.jsx: " + a[:70])
    s = s.replace(a, b)

page = '''/* ---------------- vendor accounts ---------------- */

function VendorAccounts() {
  const call = useCall();
  const [rows, setRows] = React.useState(null);
  const [error, setError] = React.useState("");
  const [info, setInfo] = React.useState("");

  const load = React.useCallback(() => {
    setError("");
    return call("/admin/vendor-accounts").then((d) => setRows(d.items)).catch((e) => setError(e.message));
  }, [call]);
  React.useEffect(() => { load(); }, [load]);

  const setApproved = async (row, approved) => {
    setInfo("");
    try {
      await call(`/admin/vendor-accounts/${row.id}`, { method: "PUT", body: { approved } });
      setInfo(approved ? `${row.name} is approved. Their shop and products are now on the Marketplace.` : `${row.name} is switched off. Their shop and products are hidden.`);
      await load();
    } catch (e) { setError(e.message); }
  };

  return (
    <>
      <h1 className="ad-h1">Vendor accounts</h1>
      <p className="ad-sub">People who registered to sell on the Marketplace. Approving an account shows their shop and all their products on the website. New products from an approved vendor go live at once.</p>
      {error && <div className="ad-alert">{error}</div>}
      {info && <div className="ad-ok">{info}</div>}
      {rows === null && !error && <p className="ad-sub">Loading...</p>}
      {rows && rows.length === 0 && <div className="ad-empty">No vendors have registered yet.</div>}
      {rows && rows.length > 0 && (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr><th>Registered</th><th>Vendor</th><th>Shop</th><th>Products</th><th>Status</th><th /></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{fmtDateTime(r.createdAt)}</td>
                  <td>
                    <strong>{r.name}</strong>
                    {r.orgName && <div className="ad-subtext">{r.orgName}</div>}
                    <div className="ad-subtext">{r.email}</div>
                    {r.phone && <div className="ad-subtext">{r.phone}</div>}
                  </td>
                  <td>{r.shopName || <span className="ad-subtext">Not set up yet</span>}</td>
                  <td>{r.products}</td>
                  <td><strong>{r.isApproved ? "Approved" : "Waiting for approval"}</strong></td>
                  <td className="ad-row-actions">
                    {r.isApproved ? (
                      <button type="button" className="ad-btn small danger" onClick={() => window.confirm(`Switch off ${r.name}? Their shop and products will be hidden.`) && setApproved(r, false)}>Switch off</button>
                    ) : (
                      <button type="button" className="ad-btn small" onClick={() => setApproved(r, true)}>Approve</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

'''
rep("/* ---------------- dashboard ---------------- */", page + "/* ---------------- dashboard ---------------- */")
rep('          <span className="ad-group">Marketplace</span>\n',
    '          <span className="ad-group">Marketplace</span>\n          <NavLink to="/admin/vendor-accounts">Vendor accounts</NavLink>\n')
rep('        <Route path="headings" element={<Headings />} />',
    '        <Route path="vendor-accounts" element={<VendorAccounts />} />\n        <Route path="headings" element={<Headings />} />')
shutil.copy(p, p + ".bak-vendor")
open(p, "w", encoding="utf-8").write(s)
print("Done. 'Vendor accounts' added under Marketplace in the admin menu.")
