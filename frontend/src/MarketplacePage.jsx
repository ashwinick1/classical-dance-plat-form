import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ChevronRight,
  ArrowRight,
  Heart,
  Star,
  Flower2,
  Shirt,
  Gem,
  Bell,
  Video,
  Palette,
  Music,
  Mic,
  Sparkles,
  ShoppingBag,
  Award,
  Users,
  MapPin,
  Globe,
  X
} from "lucide-react";

import { api } from "./api";
import { useWishlist } from "./ShopStore";
import { useAuth } from "./AuthContext";

import { PageHeader, PageHero } from "./SharedLayout";
import SiteFooter from "./SiteFooter";
import "./EventsPage.css";
import "./MarketplacePage.css";

/* ---------- data: comes from the admin panel (/api/content/marketplace) ---------- */

// Shown ONLY if the backend cannot be reached.
const FALLBACK = {
  categories: [
    { id: 1, title: "Dance Costumes", text: "Traditional costumes, stitching & custom designs", imageUrl: "/images/market/cat-costumes.png" },
    { id: 2, title: "Jewellery", text: "Temple jewellery, ornaments & accessories", imageUrl: "/images/market/cat-jewellery.png" },
    { id: 3, title: "Dance Accessories", text: "Ghungroo, makeup & hair accessories", imageUrl: "/images/market/cat-accessories.png" },
    { id: 4, title: "Costume Rentals", text: "Rent costumes & jewellery for performances", imageUrl: "/images/market/cat-rentals.png" },
    { id: 5, title: "Venues & Studios", text: "Auditoriums, halls & practice spaces", imageUrl: "/images/market/cat-venues.png" },
    { id: 6, title: "Professional Services", text: "Photography, makeup, music & event services", imageUrl: "/images/market/cat-services.png" }
  ],
  products: [
    { id: 1, name: "Bharatanatyam Costume (Silk)", tag: "Costume", categoryId: 1, price: 8500, imageUrl: "/images/market/prod-costume.png" },
    { id: 2, name: "Temple Jewellery Set", tag: "Jewellery", categoryId: 2, price: 4200, imageUrl: "/images/market/prod-jewellery.png" },
    { id: 3, name: "Professional Ghungroo (100 Bells)", tag: "Accessory", categoryId: 3, price: 1800, imageUrl: "/images/market/prod-ghungroo.png" },
    { id: 4, name: "Dance Makeup Kit (Classical)", tag: "Accessory", categoryId: 3, price: 2400, imageUrl: "/images/market/prod-makeup.png" },
    { id: 5, name: "Hair Decoration Set (Jada & Flowers)", tag: "Accessory", categoryId: 3, price: 650, imageUrl: "/images/market/prod-hair.png" }
  ],
  vendors: [
    { id: 1, name: "Natya Vastra", type: "Costumes & Rentals", rating: 4.8, reviews: 128, icon: "Shirt" },
    { id: 2, name: "Abharana Arts", type: "Dance Jewellery", rating: 4.7, reviews: 95, icon: "Gem" },
    { id: 3, name: "Nritya Accessories", type: "Accessories & Props", rating: 4.9, reviews: 67, icon: "Bell" },
    { id: 4, name: "Ranga Studio", type: "Photography & Videography", rating: 4.8, reviews: 142, icon: "Video" }
  ]
};

// Icon names the admin can choose for a vendor (keep in sync with VENDOR_ICONS in AdminApp.jsx)
const VENDOR_ICONS = { Shirt, Gem, Bell, Video, Palette, Music, Mic, Sparkles, ShoppingBag, Star, Heart, Award, Users, MapPin, Globe };

function useMarket() {
  const [data, setData] = React.useState(null);
  React.useEffect(() => {
    let cancelled = false;
    api("/content/marketplace")
      .then((d) => { if (!cancelled) setData(d); })
      .catch(() => { if (!cancelled) setData(FALLBACK); });
    return () => { cancelled = true; };
  }, []);
  return data;
}

const rupees = (n) => (n == null ? "" : `₹ ${Number(n).toLocaleString("en-IN")}`);

/* ---------- small pieces ---------- */

function Heading({ title, action }) {
  return (
    <div className="mp-heading">
      <div className="mp-heading-row">
        <span className="mp-line" />
        <h2>{title}</h2>
        <span className="mp-line" />
      </div>
      <Flower2 className="mp-heading-flower" size={20} strokeWidth={1.6} />
      {action}
    </div>
  );
}

function CategoryCard({ item, active, onSelect }) {
  return (
    <Link to={`/marketplace/category/${item.id}`} className={`mp-cat ${active ? "active" : ""}`}>
      {item.imageUrl && <img src={item.imageUrl} alt={item.title} loading="lazy" />}
      <span className="mp-cat-body">
        <span>
          <strong>{item.title}</strong>
          <small>{item.text}</small>
        </span>
        <ChevronRight size={16} />
      </span>
    </Link>
  );
}

function ProductCard({ product, liked, onLike }) {
  return (
    <article className="mp-product">
      <div className="mp-product-img">
        {product.imageUrl && <Link to={`/marketplace/product/${product.id}`}><img src={product.imageUrl} alt={product.name} loading="lazy" /></Link>}
        <button
          type="button"
          className={`mp-heart ${liked ? "on" : ""}`}
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={liked}
          onClick={() => onLike(product.id)}
        >
          <Heart size={16} fill={liked ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="mp-product-body">
        <h3><Link to={`/marketplace/product/${product.id}`}>{product.name}</Link></h3>
        <div className="mp-product-meta">
          {product.tag ? <span className="mp-chip">{product.tag}</span> : <span />}
          {product.price != null && <span className="mp-price">{rupees(product.price)}</span>}
        </div>
      </div>
    </article>
  );
}

function VendorCard({ vendor }) {
  const Icon = VENDOR_ICONS[vendor.icon] || Sparkles;
  return (
    <article className="mp-vendor">
      <span className="mp-vendor-icon" style={{ background: "var(--site-primary, #064b4b)" }}>
        <Icon size={30} strokeWidth={1.6} />
      </span>
      <div>
        <h3>{vendor.name}</h3>
        <p>{vendor.type}</p>
        {vendor.rating != null && (
          <div className="mp-rating">
            <Star size={17} fill="currentColor" />
            <strong>{Number(vendor.rating).toFixed(1)}</strong>
            {vendor.reviews != null && <span>({vendor.reviews})</span>}
          </div>
        )}
      </div>
    </article>
  );
}

/* ---------- page ---------- */

export default function MarketplacePage() {
  const [params] = useSearchParams();
  const { user } = useAuth();
  const isVendor = String(user?.role || "").toUpperCase() === "VENDOR";
  const fromLink = Number(params.get("category")) || null; // e.g. /marketplace?category=3 from the home page
  const [category, setCategory] = React.useState(fromLink);
  const wishlist = useWishlist();
  const liked = wishlist.ids;

  const selectCategory = (key) => setCategory((prev) => (prev === key ? null : key));
  const toggleLike = (id) => wishlist.toggle(id);

  const market = useMarket();
  const CATEGORIES = market?.categories || [];
  const PRODUCTS = market?.products || [];
  const VENDORS = market?.vendors || [];

  const activeCat = CATEGORIES.find((c) => c.id === category);
  const products = category ? PRODUCTS.filter((p) => p.categoryId === category) : PRODUCTS;

  return (
    <div className="ev-page mp-page">
      <PageHeader active="marketplace" />

      <PageHero
        flat
        className="mp-hero"
        title={
          <>
            Classical Dance
            <br />
            <em>Marketplace</em>
          </>
        }
        lines={[
          "Find traditional dance costumes, jewellery,",
          "accessories, rentals and professional services —",
          "all in one place."
        ]}
      />

      <main className="mp-main">
        <section>
          <Heading title="Browse by Category" />
          <div className="mp-cat-grid">
            {CATEGORIES.map((c) => (
              <CategoryCard key={c.id} item={c} active={category === c.id} onSelect={selectCategory} />
            ))}
          </div>
        </section>

        <section>
          <Heading
            title="Featured Products"
            action={
              <a className="mp-viewall" href="#products" onClick={(e) => { e.preventDefault(); setCategory(null); }}>
                View All <ArrowRight size={15} />
              </a>
            }
          />

          {activeCat && (
            <div className="mp-filter-note">
              Showing: <strong>{activeCat.title}</strong>
              <button type="button" onClick={() => setCategory(null)}>
                <X size={14} /> Clear
              </button>
            </div>
          )}

          {products.length > 0 ? (
            <div className="mp-product-grid" id="products">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} liked={liked.includes(p.id)} onLike={toggleLike} />
              ))}
            </div>
          ) : market ? (
            <p className="mp-empty">
              No listings in this category yet. Vendors can add theirs by registering below.
            </p>
          ) : null}
        </section>

        <section>
          <Heading
            title="Featured Vendors"
            action={
              <a className="mp-viewall" href="#vendors" onClick={(e) => e.preventDefault()}>
                View All <ArrowRight size={15} />
              </a>
            }
          />
          <div className="mp-vendor-grid" id="vendors">
            {VENDORS.map((v) => (
              <VendorCard key={v.id} vendor={v} />
            ))}
          </div>
        </section>
      </main>

      <section className="mp-seller">
        <div className="mp-seller-art mp-seller-left" />
        <div className="mp-seller-art mp-seller-right" />
        <div className="mp-seller-text">
          {isVendor ? (
            <>
              <h2>Your vendor account is active</h2>
              <p>Your products and services appear here once they are added and approved.</p>
            </>
          ) : (
            <>
              <h2>Are You a Seller?</h2>
              <p>List your products or services and reach the classical dance community.</p>
              <Link to="/register?role=vendor" className="mp-seller-btn">Register as a Vendor</Link>
            </>
          )}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
