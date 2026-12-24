#!/usr/bin/env python3
"""Home Marketplace buttons and headings come from Admin > Section headings. Run from frontend/src. Safe to run twice (.bak-mtexts)."""
import shutil, sys

def edit(p, pairs, done_marker):
    s = open(p, encoding="utf-8").read()
    if done_marker in s:
        print(p, "already done."); return
    for a, b in pairs:
        if s.count(a) != 1: sys.exit("Could not find this in %s (or it appears twice): %s\nNothing changed." % (p, a[:70]))
        s = s.replace(a, b)
    shutil.copy(p, p + ".bak-mtexts")
    open(p, "w", encoding="utf-8").write(s)
    print(p, "updated.")

edit("HomeMarketplace.jsx", [
    ("function Banner({ title, text, categories }) {", "function Banner({ title, text, categories, shopText, sellText }) {"),
    ("Shop the marketplace <ArrowRight size={17} />", "{shopText} <ArrowRight size={17} />"),
    ("            Sell on the platform\n", "            {sellText}\n"),
    ("function Categories({ items }) {", "function Categories({ items, title, linkText }) {"),
    ('<Heading title="Shop by category" to="/marketplace" linkText="All categories" />', '<Heading title={title} to="/marketplace" linkText={linkText} />'),
    ("function Products({ items }) {", "function Products({ items, title, linkText }) {"),
    ('<Heading title="Featured products" to="/marketplace" />', '<Heading title={title} to="/marketplace" linkText={linkText} />'),
    ("function Vendors({ items }) {", "function Vendors({ items, title, linkText }) {"),
    ('<Heading title="Vendors to know" to="/marketplace" />', '<Heading title={title} to="/marketplace" linkText={linkText} />'),
    ("        categories={categories}\n      />\n      <Categories items={categories} />\n      <Products items={products} />\n      <Vendors items={vendors} />",
     '        categories={categories}\n        shopText={settings?.market_btn_shop || "Shop the marketplace"}\n        sellText={settings?.market_btn_sell || "Sell on the platform"}\n      />\n      <Categories items={categories} title={settings?.market_cats_title || "Shop by category"} linkText={settings?.market_cats_link || "All categories"} />\n      <Products items={products} title={settings?.market_products_title || "Featured products"} linkText={settings?.market_products_link || "View all"} />\n      <Vendors items={vendors} title={settings?.market_vendors_title || "Vendors to know"} linkText={settings?.market_vendors_link || "View all"} />'),
], "market_btn_shop")

edit("AdminApp.jsx", [
    ("function Headings() {", '''const HEADING_DEFAULTS = {
  market_title: "Shop for the stage",
  market_text: "Costumes, temple jewellery, ghungroo and rentals from vendors who know classical dance.",
  market_btn_shop: "Shop the marketplace",
  market_btn_sell: "Sell on the platform",
  market_cats_title: "Shop by category",
  market_cats_link: "All categories",
  market_products_title: "Featured products",
  market_products_link: "View all",
  market_vendors_title: "Vendors to know",
  market_vendors_link: "View all",
};

function Headings() {'''),
    ('<input type="text" value={values[key] ?? ""} maxLength={500} onChange={(e) => setValues({ ...values, [key]: e.target.value })} />',
     '<input type="text" value={values[key] ?? ""} maxLength={500} placeholder={HEADING_DEFAULTS[key] ? `Shown now: ${HEADING_DEFAULTS[key]}` : ""} onChange={(e) => setValues({ ...values, [key]: e.target.value })} />'),
], "HEADING_DEFAULTS")
