#!/usr/bin/env python3
"""Marketplace banner page: ONE picture box (instead of three), shown as a large arch.
Run from frontend/src. Safe to run twice (.bak-single)."""
import re, shutil, sys

p = "AdminApp.jsx"
s = open(p, encoding="utf-8").read()
start = s.find("/* ---------------- Marketplace banner (home page) ---------------- */")
end = re.search(r'/\* -+ dashboard -+ \*/', s)
if start < 0 or not end or end.start() < start:
    sys.exit("Could not find the Marketplace banner page in AdminApp.jsx. Apply add_market_banner_page.py first. Nothing changed.")
if "Banner picture" in s[start:end.start()] and "Picture 2" not in s[start:end.start()]:
    print("AdminApp.jsx already has the single picture.")
else:
    page = r'''/* ---------------- Marketplace banner (home page) ---------------- */

const MB_GROUPS = [
  ["Banner", [
    ["market_title", "Heading", "text", "Shop for the stage"],
    ["market_text", "Text", "textarea", "Costumes, temple jewellery, ghungroo and rentals from vendors who know classical dance."],
    ["market_btn_shop", "Shop button text", "text", "Shop the marketplace"],
    ["market_btn_shop_url", "Shop button link", "link", "/marketplace"],
    ["market_btn_sell", "Sell button text", "text", "Sell on the platform"],
    ["market_btn_sell_url", "Sell button link", "link", "/register?role=vendor"],
  ]],
  ["Banner picture", [
    ["market_img1", "Picture", "image", ""],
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
      body.market_img2 = "";
      body.market_img3 = "";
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
              {group === "Banner picture" && <p className="ad-sub">One tall picture (about 800 x 1000 px) shown in an arch next to the heading. Leave it empty to show your Marketplace category pictures instead.</p>}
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
    shutil.copy(p, p + ".bak-single")
    s = s[:start] + page + s[end.start():]
    open(p, "w", encoding="utf-8").write(s)
    print("AdminApp.jsx updated.")

# make one or two pictures big
c = "HomeMarketplace.css"
css = open(c, encoding="utf-8").read()
if ".hm-arches.n1" in css:
    print("HomeMarketplace.css already has the single-picture style.")
else:
    shutil.copy(c, c + ".bak-single")
    css += """
/* one or two banner pictures: make them larger */
.hm-arches.n1 .hm-arch { width: clamp(170px, 20vw, 290px); height: 100%; }
.hm-arches.n2 .hm-arch { width: clamp(120px, 13vw, 190px); height: 88%; }
.hm-arches.n2 .hm-arch:nth-child(2) { height: 100%; }
"""
    open(c, "w", encoding="utf-8").write(css)
    print("HomeMarketplace.css updated.")
