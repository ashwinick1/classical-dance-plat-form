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

function Banner({ title, text, categories }) {
  const { user } = useAuth();
  const isVendor = String(user?.role || "").toUpperCase() === "VENDOR";
  const pictures = categories.filter((c) => c.imageUrl).slice(0, 3);
  return (
    <section className="hm-banner">
      <div className="hm-banner-text">
        <h2>{title}</h2>
        <p>{text}</p>
        <div className="hm-banner-actions">
          <Link to="/marketplace" className="hm-btn gold">
            Shop the marketplace <ArrowRight size={17} />
          </Link>
          {!isVendor && (
            <Link to="/register?role=vendor" className="hm-btn outline">
              Sell on the platform
            </Link>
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

function Categories({ items }) {
  if (!items.length) return null;
  return (
    <section className="hm-block">
      <Heading title="Shop by category" to="/marketplace" linkText="All categories" />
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

function Products({ items }) {
  if (!items.length) return null;
  return (
    <section className="hm-block">
      <Heading title="Featured products" to="/marketplace" />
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

function Vendors({ items }) {
  if (!items.length) return null;
  return (
    <section className="hm-block">
      <Heading title="Vendors to know" to="/marketplace" />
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
  if (!categories.length && !products.length && !vendors.length) return null;

  return (
    <div className="hm" id="marketplace">
      <Banner
        title={settings?.market_title || DEFAULT_TITLE}
        text={settings?.market_text || DEFAULT_TEXT}
        categories={categories}
      />
      <Categories items={categories} />
      <Products items={products} />
      <Vendors items={vendors} />
    </div>
  );
}
