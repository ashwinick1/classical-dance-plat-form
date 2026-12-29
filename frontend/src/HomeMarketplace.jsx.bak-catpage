import { useState as __useState, useEffect as __useEffect } from "react";
import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Star,
  Shirt,
  Gem,
  Bell,
  Video,
  Palette,
  Music,
  Mic,
  Sparkles,
  ShoppingBag,
  Heart,
  Award,
  Users,
  MapPin,
  Globe
} from "lucide-react";

import { useAuth } from "./AuthContext";
import "./HomeMarketplace.css";

/* The Marketplace block of the home page.
   Everything here comes from the admin panel (Marketplace menu + Section headings). */

const VENDOR_ICONS = { Shirt, Gem, Bell, Video, Palette, Music, Mic, Sparkles, ShoppingBag, Star, Heart, Award, Users, MapPin, Globe };

const DEFAULT_TITLE = "Shop for the stage";
const DEFAULT_TEXT =
  "Costumes, temple jewellery, ghungroo and rentals from vendors who know classical dance.";

const rupees = (n) => (n == null ? "" : `₹ ${Number(n).toLocaleString("en-IN")}`);

function Heading({ title, to, linkText = "View all" }) {
  return (
    <div className="hm-head">
      <h2>{title}</h2>
      {to && (
        <Link to={to} className="hm-more">
          {linkText} <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}

/* A button link that only accepts a page on this site (/...) or an https:// address. */
function BtnLink({ to, fallback, className, children }) {
  const url = typeof to === "string" && to.trim() ? to.trim() : fallback;
  if (url.startsWith("/") && !url.startsWith("//")) return <Link to={url} className={className}>{children}</Link>;
  if (/^https:\/\/\S+$/i.test(url)) return <a href={url} className={className} target="_blank" rel="noopener noreferrer">{children}</a>;
  return <Link to={fallback} className={className}>{children}</Link>;
}

function Banner({ title, text, categories, shopText, sellText, shopUrl, sellUrl, images, imageSide, imageSize, imageFit, imageHeight, imageWidth, bannerHeight }) {
  const __picSrc = (images || []).map((x) => (typeof x === "string" ? x : x?.imageUrl)).filter(Boolean)[0];
  const [__picR, __setPicR] = __useState(0);
  __useEffect(() => {
    if (!__picSrc) { __setPicR(0); return; }
    const im = new Image();
    im.onload = () => __setPicR(im.naturalWidth && im.naturalHeight ? im.naturalWidth / im.naturalHeight : 0);
    im.src = __picSrc;
  }, [__picSrc]);
  const __picMaxW = Math.min(800, Math.max(80, Number(imageWidth) || 400));
  const __picH0 = Math.min(700, Math.max(80, Number(imageHeight) || 320));
  const __picH = bannerHeight ? Math.min(__picH0, Math.max(80, Number(bannerHeight) - 120)) : __picH0;
  const __picW = __picR ? Math.round(Math.min(__picMaxW, __picH * __picR)) : __picMaxW;

  const { user } = useAuth();
  const isVendor = String(user?.role || "").toUpperCase() === "VENDOR";
  const custom = (images || []).filter(Boolean).map((u, i) => ({ id: `custom${i}`, imageUrl: u }));
  const pictures = custom.slice(0, 1);
  return (
    <section className={`hm-banner ${imageSide === "left" ? "pic-left" : ""} ${bannerHeight ? "bn-fixed" : ""}`} style={bannerHeight ? { "--bn-h": `${Math.min(900, Math.max(200, Number(bannerHeight) || 380))}px` } : undefined}>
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

      {pictures.length > 0 && (
        <div className={`hm-arches n1 ${imageHeight || imageWidth || bannerHeight ? "pic-custom" : ""} size-${["small", "large"].includes(imageSize) ? imageSize : "medium"} fit-${imageFit === "crop" ? "crop" : "whole"}`} style={{ "--pic-fw": `${__picW}px`, "--pic-h": `${__picH}px` }} aria-hidden="true">
          <span className="hm-arch">
            <img src={pictures[0].imageUrl} alt="" loading="lazy" />
          </span>
        </div>
      )}
    </section>
  );
}

function Categories({ items, title, linkText }) {
  if (!items.length) return null;
  return (
    <section className="hm-block">
      <Heading title={title} to="/marketplace" linkText={linkText} />
      <div className="hm-cats">
        {items.map((c) => (
          <Link key={c.id} to={`/marketplace?category=${c.id}`} className="hm-cat">
            <span className="hm-cat-arch">
              {c.imageUrl ? <img src={c.imageUrl} alt="" loading="lazy" /> : <ShoppingBag size={34} strokeWidth={1.3} />}
            </span>
            <strong>{c.title}</strong>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Products({ items, title, linkText }) {
  if (!items.length) return null;
  return (
    <section className="hm-block">
      <Heading title={title} to="/marketplace" linkText={linkText} />
      <div className="hm-products">
        {items.map((p) => (
          <Link key={p.id} to="/marketplace" className="hm-product">
            <span className="hm-product-img">
              {p.imageUrl ? <img src={p.imageUrl} alt={p.name} loading="lazy" /> : <ShoppingBag size={36} strokeWidth={1.3} />}
            </span>
            <span className="hm-product-body">
              {p.tag && <span className="hm-chip">{p.tag}</span>}
              <strong>{p.name}</strong>
              {p.price != null && <span className="hm-price">{rupees(p.price)}</span>}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Vendors({ items, title, linkText }) {
  if (!items.length) return null;
  return (
    <section className="hm-block">
      <Heading title={title} to="/marketplace" linkText={linkText} />
      <div className="hm-vendors">
        {items.map((v) => {
          const Icon = VENDOR_ICONS[v.icon] || Sparkles;
          return (
            <Link key={v.id} to="/marketplace" className="hm-vendor">
              <span className="hm-vendor-icon"><Icon size={26} strokeWidth={1.6} /></span>
              <span>
                <strong>{v.name}</strong>
                <small>{v.type}</small>
                {v.rating != null && (
                  <span className="hm-rating">
                    <Star size={14} fill="currentColor" /> {Number(v.rating).toFixed(1)}
                    {v.reviews != null && <em>({v.reviews})</em>}
                  </span>
                )}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default function HomeMarketplace({ market, settings }) {
  if (!market) return null;
  const categories = market.categories || [];
  const products = market.products || [];
  const vendors = market.vendors || [];

  return (
    <div className="hm" id="marketplace">
      <Banner
        title={settings?.market_title || DEFAULT_TITLE}
        text={settings?.market_text || DEFAULT_TEXT}
        categories={categories}
        shopText={settings?.market_btn_shop || "Shop the marketplace"}
        sellText={settings?.market_btn_sell || "Sell on the platform"}
        shopUrl={settings?.market_btn_shop_url}
        sellUrl={settings?.market_btn_sell_url}
        images={[settings?.market_img1, settings?.market_img2, settings?.market_img3]}
        imageSide={settings?.market_img_side}
        imageSize={settings?.market_img_size}
        imageHeight={settings?.market_img_height}
        imageWidth={settings?.market_img_width}
        bannerHeight={settings?.market_banner_height}
        imageFit={settings?.market_img_fit}
      />
      {settings?.market_show_cats !== "no" && <Categories items={categories} title={settings?.market_cats_title || "Shop by category"} linkText={settings?.market_cats_link || "All categories"} />}
      {settings?.market_show_products !== "no" && <Products items={products} title={settings?.market_products_title || "Featured products"} linkText={settings?.market_products_link || "View all"} />}
      {settings?.market_show_vendors !== "no" && <Vendors items={vendors} title={settings?.market_vendors_title || "Vendors to know"} linkText={settings?.market_vendors_link || "View all"} />}
    </div>
  );
}
