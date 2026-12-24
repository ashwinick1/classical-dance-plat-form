#!/usr/bin/env python3
"""Makes the Marketplace banner's buttons (text + link) and three pictures editable.
Written for your HomeMarketplace.jsx (keeps 'Sell' hidden for vendors). Run from frontend/src.
Safe to run twice (.bak-fixbanner). Afterwards run add_market_banner_frontend.py to patch the admin page."""
import re, shutil, sys

p = "HomeMarketplace.jsx"
s = open(p, encoding="utf-8").read()
if "BtnLink" in s:
    print("HomeMarketplace.jsx already done.")
    sys.exit(0)

m = re.search(r"function Banner\(\{[^)]*\}\) \{.*?\n\}\n\nfunction Categories", s, re.S)
if not m or "isVendor" not in m.group(0) or "shopText" not in m.group(0):
    sys.exit("Could not recognise the Banner function in HomeMarketplace.jsx. Nothing changed. Send me a screenshot of it.")

banner = '''/* A button link that only accepts a page on this site (/...) or an https:// address. */
function BtnLink({ to, fallback, className, children }) {
  const url = typeof to === "string" && to.trim() ? to.trim() : fallback;
  if (url.startsWith("/") && !url.startsWith("//")) return <Link to={url} className={className}>{children}</Link>;
  if (/^https:\\/\\/\\S+$/i.test(url)) return <a href={url} className={className} target="_blank" rel="noopener noreferrer">{children}</a>;
  return <Link to={fallback} className={className}>{children}</Link>;
}

function Banner({ title, text, categories, shopText, sellText, shopUrl, sellUrl, images }) {
  const { user } = useAuth();
  const isVendor = String(user?.role || "").toUpperCase() === "VENDOR";
  const custom = (images || []).filter(Boolean).map((u, i) => ({ id: `custom${i}`, imageUrl: u }));
  const pictures = custom.length ? custom : categories.filter((c) => c.imageUrl).slice(0, 3);
  return (
    <section className="hm-banner">
      <div className="hm-banner-text">
        <h2>{title}</h2>
        <p>{text}</p>
        <div className="hm-banner-actions">
          <BtnLink to={shopUrl} fallback="/marketplace" className="hm-btn gold">
            {shopText} <ArrowRight size={17} />
          </BtnLink>
          {!isVendor && (
            <BtnLink to={sellUrl} fallback="/register?role=vendor" className="hm-btn outline">
              {sellText}
            </BtnLink>
          )}
        </div>
      </div>

      <div className={`hm-arches n${pictures.length}`} aria-hidden="true">
        {pictures.length > 0 ? (
          pictures.map((c) => (
            <span className="hm-arch" key={c.id}>
              <img src={c.imageUrl} alt="" loading="lazy" />
            </span>
          ))
        ) : (
          <span className="hm-arch empty"><ShoppingBag size={56} strokeWidth={1.2} /></span>
        )}
      </div>
    </section>
  );
}

function Categories'''
s = s[:m.start()] + banner + s[m.end():]

a = '        sellText={settings?.market_btn_sell || "Sell on the platform"}\n'
if s.count(a) != 1: sys.exit("Could not find the Banner call. Nothing changed.")
s = s.replace(a, a + '        shopUrl={settings?.market_btn_shop_url}\n        sellUrl={settings?.market_btn_sell_url}\n        images={[settings?.market_img1, settings?.market_img2, settings?.market_img3]}\n')

shutil.copy(p, p + ".bak-fixbanner")
open(p, "w", encoding="utf-8").write(s)
print("HomeMarketplace.jsx updated.")

# hint text in the admin: the sell button goes to the vendor sign-up by default
p = "AdminApp.jsx"
try:
    a = open(p, encoding="utf-8").read()
    b = a.replace('["market_btn_sell_url", "Sell button link", "link", "/register"]', '["market_btn_sell_url", "Sell button link", "link", "/register?role=vendor"]').replace('market_btn_sell_url: "/register",', 'market_btn_sell_url: "/register?role=vendor",')
    if a != b:
        shutil.copy(p, p + ".bak-fixbanner")
        open(p, "w", encoding="utf-8").write(b)
        print("AdminApp.jsx hints updated.")
except FileNotFoundError:
    pass
