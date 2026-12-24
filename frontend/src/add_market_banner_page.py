#!/usr/bin/env python3
"""Home layout > Marketplace > "Edit content" opens a Marketplace banner page (texts, buttons, links, pictures).
Needs the home layout, market-texts and market-banner patches. Run from frontend/src. Safe to run twice (.bak-mbpage)."""
import re, shutil, sys

def load(p): return open(p, encoding="utf-8").read()
def save(p, s):
    shutil.copy(p, p + ".bak-mbpage")
    open(p, "w", encoding="utf-8").write(s)

p = "HomeLayout.jsx"; s = load(p)
if "/admin/home-layout/marketplace" in s:
    print("HomeLayout.jsx already done.")
else:
    a = '["marketplace", "Marketplace", "/admin/market-categories"]'
    if s.count(a) != 1: sys.exit("Could not find the Marketplace line in HomeLayout.jsx. Apply the home layout first. Nothing changed.")
    save(p, s.replace(a, '["marketplace", "Marketplace", "/admin/home-layout/marketplace"]')); print("HomeLayout.jsx updated.")

p = "AdminApp.jsx"; s = load(p)
if "function MarketBannerEditor" in s:
    print("AdminApp.jsx already has the page.")
else:
    if "HEADING_DEFAULTS" not in s or "function HomeLayoutManager" not in s:
        sys.exit("Apply the home layout and market-texts patches first. Nothing changed.")
    page = r'''/* ---------------- Marketplace banner (home page) ---------------- */

const MB_GROUPS = [
  ["Banner", [
    ["market_title", "Heading", "text", "Shop for the stage"],
    ["market_text", "Text", "textarea", "Costumes, temple jewellery, ghungroo and rentals from vendors who know classical dance."],
    ["market_btn_shop", "Shop button text", "text", "Shop the marketplace"],
    ["market_btn_shop_url", "Shop button link", "link", "/marketplace"],
    ["market_btn_sell", "Sell button text", "text", "Sell on the platform"],
    ["market_btn_sell_url", "Sell button link", "link", "/register"],
  ]],
  ["Banner pictures", [
    ["market_img1", "Picture 1 (left)", "image", ""],
    ["market_img2", "Picture 2 (middle)", "image", ""],
    ["market_img3", "Picture 3 (right)", "image", ""],
  ]],
  ["Rows below the banner", [
    ["market_cats_title", "Categories heading", "text", "Shop by category"],
    ["market_cats_link", "Categories link text", "text", "All categories"],
    ["market_products_title", "Products heading", "text", "Featured products"],
    ["market_products_link", "Products link text", "text", "View all"],
    ["market_vendors_title", "Vendors heading", "text", "Vendors to know"],
    ["market_vendors_link", "Vendors link text", "text", "View all"],
  ]],
];

function MarketBannerEditor() {
  const call = useCall();
  const [values, setValues] = React.useState(null);
  const [error, setError] = React.useState("");
  const [saved, setSaved] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const keys = MB_GROUPS.flatMap(([, f]) => f.map((x) => x[0]));

  React.useEffect(() => {
    call("/admin/settings").then((d) => {
      if (!("market_img1" in d.labels) || !("market_btn_shop_url" in d.labels)) {
        setError("The server is missing the banner settings. Apply the market-texts and market-banner backend patches, then restart the backend.");
      }
      setValues(Object.fromEntries(keys.map((k) => [k, d.settings[k] || ""])));
    }).catch((e) => setError(e.message));
  }, [call]);

  const save = async (e) => {
    e.preventDefault();
    setError(""); setSaved(false);
    for (const [, fields] of MB_GROUPS) {
      for (const [k, label, kind] of fields) {
        const v = (values[k] || "").trim();
        if (kind === "link" && v && !((v.startsWith("/") && !v.startsWith("//")) || /^https:\/\/\S+$/i.test(v))) {
          setError(`${label} must start with / (a page on this website) or https://`); return;
        }
      }
    }
    setBusy(true);
    try {
      const body = Object.fromEntries(keys.map((k) => [k, (values[k] || "").trim()]));
      const d = await call("/admin/settings", { method: "PUT", body });
      setValues(Object.fromEntries(keys.map((k) => [k, d.settings[k] || ""])));
      setSaved(true);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <>
      <div className="ad-head">
        <div>
          <h1 className="ad-h1">Marketplace banner</h1>
          <p className="ad-sub">The Marketplace section on the home page. Leave a box empty to use the text shown in grey.</p>
        </div>
        <Link className="ad-btn" to="/admin/home-layout">← Back</Link>
      </div>
      {error && <div className="ad-alert" role="alert">{error}</div>}
      {!values && !error && <p className="ad-sub">Loading...</p>}
      {values && (
        <form onSubmit={save}>
          {MB_GROUPS.map(([group, fields]) => (
            <div className="ad-panel" key={group} style={{ marginBottom: 18 }}>
              <h2 className="ad-h2">{group}</h2>
              {group === "Banner pictures" && <p className="ad-sub">Leave all three empty to use your Marketplace category pictures.</p>}
              {fields.map(([k, label, kind, def]) => (
                <div className="ad-field" key={k}>
                  <span className="ad-label">{label}</span>
                  {kind === "image" ? (
                    <ImageField value={values[k] || ""} onChange={(v) => setValues({ ...values, [k]: v })} />
                  ) : kind === "textarea" ? (
                    <textarea rows={3} maxLength={500} value={values[k]} placeholder={def} onChange={(e) => setValues({ ...values, [k]: e.target.value })} />
                  ) : (
                    <input type="text" maxLength={500} value={values[k]} placeholder={def} onChange={(e) => setValues({ ...values, [k]: e.target.value })} />
                  )}
                  {kind === "link" && <small>A page on this website, like /events, or an https:// address</small>}
                </div>
              ))}
            </div>
          ))}
          <p className="ad-sub">The category, product and vendor items themselves are managed in the Marketplace menu.</p>
          <div className="ad-actions">
            {saved && <span className="ad-ok">Saved ✓</span>}
            <button className="ad-btn gold" disabled={busy}>{busy ? "Saving..." : "Save banner"}</button>
          </div>
        </form>
      )}
    </>
  );
}

'''
    m = re.search(r'/\* -+ dashboard -+ \*/', s)
    if not m: sys.exit("Could not find the dashboard marker in AdminApp.jsx. Nothing changed.")
    s = s[:m.start()] + page + s[m.start():]
    a = '        <Route path="home-layout" element={<HomeLayoutManager />} />\n'
    if s.count(a) != 1: sys.exit("Could not find the home-layout route. Nothing changed.")
    s = s.replace(a, a + '        <Route path="home-layout/marketplace" element={<MarketBannerEditor />} />\n')
    save(p, s); print("AdminApp.jsx updated.")
print("Done.")
