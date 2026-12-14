import React from "react";
import { Link } from "react-router-dom";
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
  X
} from "lucide-react";

import { PageHeader, PageHero } from "./SharedLayout";
import SiteFooter from "./SiteFooter";
import "./EventsPage.css";
import "./MarketplacePage.css";

/* ---------- sample data (replace with API data later) ---------- */

const CATEGORIES = [
  { key: "costumes", title: "Dance Costumes", text: "Traditional costumes, stitching & custom designs", image: "/images/market/cat-costumes.png" },
  { key: "jewellery", title: "Jewellery", text: "Temple jewellery, ornaments & accessories", image: "/images/market/cat-jewellery.png" },
  { key: "accessories", title: "Dance Accessories", text: "Ghungroo, makeup & hair accessories", image: "/images/market/cat-accessories.png" },
  { key: "rentals", title: "Costume Rentals", text: "Rent costumes & jewellery for performances", image: "/images/market/cat-rentals.png" },
  { key: "venues", title: "Venues & Studios", text: "Auditoriums, halls & practice spaces", image: "/images/market/cat-venues.png" },
  { key: "services", title: "Professional Services", text: "Photography, makeup, music & event services", image: "/images/market/cat-services.png" }
];

const PRODUCTS = [
  { id: 1, name: "Bharatanatyam Costume (Silk)", tag: "Costume", category: "costumes", price: "₹ 8,500", image: "/images/market/prod-costume.png" },
  { id: 2, name: "Temple Jewellery Set", tag: "Jewellery", category: "jewellery", price: "₹ 4,200", image: "/images/market/prod-jewellery.png" },
  { id: 3, name: "Professional Ghungroo (100 Bells)", tag: "Accessory", category: "accessories", price: "₹ 1,800", image: "/images/market/prod-ghungroo.png" },
  { id: 4, name: "Dance Makeup Kit (Classical)", tag: "Accessory", category: "accessories", price: "₹ 2,400", image: "/images/market/prod-makeup.png" },
  { id: 5, name: "Hair Decoration Set (Jada & Flowers)", tag: "Accessory", category: "accessories", price: "₹ 650", image: "/images/market/prod-hair.png" }
];

const VENDORS = [
  { id: 1, name: "Natya Vastra", type: "Costumes & Rentals", rating: "4.8", reviews: 128, Icon: Shirt, color: "#8a1f55" },
  { id: 2, name: "Abharana Arts", type: "Dance Jewellery", rating: "4.7", reviews: 95, Icon: Gem, color: "#5f5a1f" },
  { id: 3, name: "Nritya Accessories", type: "Accessories & Props", rating: "4.9", reviews: 67, Icon: Bell, color: "#0b5a55" },
  { id: 4, name: "Ranga Studio", type: "Photography & Videography", rating: "4.8", reviews: 142, Icon: Video, color: "#7a2424" }
];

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
    <button
      type="button"
      className={`mp-cat ${active ? "active" : ""}`}
      onClick={() => onSelect(item.key)}
      aria-pressed={active}
    >
      <img src={item.image} alt={item.title} loading="lazy" />
      <span className="mp-cat-body">
        <span>
          <strong>{item.title}</strong>
          <small>{item.text}</small>
        </span>
        <ChevronRight size={16} />
      </span>
    </button>
  );
}

function ProductCard({ product, liked, onLike }) {
  return (
    <article className="mp-product">
      <div className="mp-product-img">
        <img src={product.image} alt={product.name} loading="lazy" />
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
        <h3>{product.name}</h3>
        <div className="mp-product-meta">
          <span className="mp-chip">{product.tag}</span>
          <span className="mp-price">{product.price}</span>
        </div>
      </div>
    </article>
  );
}

function VendorCard({ vendor }) {
  const { Icon } = vendor;
  return (
    <article className="mp-vendor">
      <span className="mp-vendor-icon" style={{ background: vendor.color }}>
        <Icon size={30} strokeWidth={1.6} />
      </span>
      <div>
        <h3>{vendor.name}</h3>
        <p>{vendor.type}</p>
        <div className="mp-rating">
          <Star size={17} fill="currentColor" />
          <strong>{vendor.rating}</strong>
          <span>({vendor.reviews})</span>
        </div>
      </div>
    </article>
  );
}

/* ---------- page ---------- */

export default function MarketplacePage() {
  const [category, setCategory] = React.useState(null);
  const [liked, setLiked] = React.useState([]);

  const selectCategory = (key) => setCategory((prev) => (prev === key ? null : key));
  const toggleLike = (id) =>
    setLiked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const activeCat = CATEGORIES.find((c) => c.key === category);
  const products = category ? PRODUCTS.filter((p) => p.category === category) : PRODUCTS;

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
              <CategoryCard key={c.key} item={c} active={category === c.key} onSelect={selectCategory} />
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
          ) : (
            <p className="mp-empty">
              No listings in this category yet. Vendors can add theirs by registering below.
            </p>
          )}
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
          <h2>Are You a Seller?</h2>
          <p>List your products or services and reach the classical dance community.</p>
          <button type="button">Register as a Vendor</button>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}