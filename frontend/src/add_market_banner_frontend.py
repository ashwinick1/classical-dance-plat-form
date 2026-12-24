#!/usr/bin/env python3
"""Home Marketplace banner: button links and the three pictures come from Admin > Section headings.
Needs market-texts applied first. Run from frontend/src. Safe to run twice (.bak-mbanner)."""
import shutil, sys

def edit(p, pairs, done_marker, need=None):
    s = open(p, encoding="utf-8").read()
    if done_marker in s:
        print(p, "already done."); return
    if need and need not in s:
        sys.exit("Apply market-texts.zip first (add_market_texts_frontend.py). Nothing changed.")
    for a, b in pairs:
        if s.count(a) != 1: sys.exit("Could not find this in %s (or it appears twice): %s\nNothing changed." % (p, a[:70]))
        s = s.replace(a, b)
    shutil.copy(p, p + ".bak-mbanner")
    open(p, "w", encoding="utf-8").write(s)
    print(p, "updated.")

edit("HomeMarketplace.jsx", [
    ("function Banner({ title, text, categories, shopText, sellText }) {\n  const pictures = categories.filter((c) => c.imageUrl).slice(0, 3);\n",
     '''/* A button link that only accepts a page on this site (/...) or an https:// address. */
function BtnLink({ to, fallback, className, children }) {
  const url = typeof to === "string" && to.trim() ? to.trim() : fallback;
  if (url.startsWith("/") && !url.startsWith("//")) return <Link to={url} className={className}>{children}</Link>;
  if (/^https:\\/\\/\\S+$/i.test(url)) return <a href={url} className={className} target="_blank" rel="noopener noreferrer">{children}</a>;
  return <Link to={fallback} className={className}>{children}</Link>;
}

function Banner({ title, text, categories, shopText, sellText, shopUrl, sellUrl, images }) {
  const custom = (images || []).filter(Boolean).map((u, i) => ({ id: `custom${i}`, imageUrl: u }));
  const pictures = custom.length ? custom : categories.filter((c) => c.imageUrl).slice(0, 3);
'''),
    ('''          <Link to="/marketplace" className="hm-btn gold">
            {shopText} <ArrowRight size={17} />
          </Link>
          <Link to="/register" className="hm-btn outline">
            {sellText}
          </Link>''',
     '''          <BtnLink to={shopUrl} fallback="/marketplace" className="hm-btn gold">
            {shopText} <ArrowRight size={17} />
          </BtnLink>
          <BtnLink to={sellUrl} fallback="/register" className="hm-btn outline">
            {sellText}
          </BtnLink>'''),
    ('        sellText={settings?.market_btn_sell || "Sell on the platform"}\n',
     '        sellText={settings?.market_btn_sell || "Sell on the platform"}\n        shopUrl={settings?.market_btn_shop_url}\n        sellUrl={settings?.market_btn_sell_url}\n        images={[settings?.market_img1, settings?.market_img2, settings?.market_img3]}\n'),
], "BtnLink", need="market_btn_shop")

edit("AdminApp.jsx", [
    ('  market_btn_shop: "Shop the marketplace",\n', '  market_btn_shop: "Shop the marketplace",\n  market_btn_shop_url: "/marketplace",\n  market_btn_sell_url: "/register",\n'),
    ('<input type="text" value={values[key] ?? ""} maxLength={500} placeholder={HEADING_DEFAULTS[key] ? `Shown now: ${HEADING_DEFAULTS[key]}` : ""} onChange={(e) => setValues({ ...values, [key]: e.target.value })} />',
     '''{key.startsWith("market_img") ? (
                <ImageField value={values[key] || ""} onChange={(v) => setValues({ ...values, [key]: v })} />
              ) : (
                <input type="text" value={values[key] ?? ""} maxLength={500} placeholder={HEADING_DEFAULTS[key] ? `Shown now: ${HEADING_DEFAULTS[key]}` : ""} onChange={(e) => setValues({ ...values, [key]: e.target.value })} />
              )}'''),
], "market_img", need="HEADING_DEFAULTS")
