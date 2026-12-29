import React from "react";
import { Link, NavLink, Outlet, Route, Routes, useNavigate, useParams } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Store,
  Plus,
  Pencil,
  Trash2,
  ShoppingBag,
  Shirt,
  Gem,
  Bell,
  Video,
  Palette,
  Music,
  Mic,
  Sparkles,
  Star,
  Heart,
  Award,
  Users,
  MapPin,
  Globe,
  Clock,
  Check
} from "lucide-react";

import { api } from "./api";
import { useAuth } from "./AuthContext";
import { VendorOrders } from "./Shop";
import { PageHeader } from "./SharedLayout";
import SiteFooter from "./SiteFooter";
import "./EventsPage.css";
import "./VendorDashboard.css";

/* The vendor's own area at /dashboard.
   A vendor sets up the shop and adds products here. New products stay hidden
   until the admin approves them (Marketplace > Products in the admin panel). */

const SHOP_ICONS = { ShoppingBag, Shirt, Gem, Bell, Video, Palette, Music, Mic, Sparkles, Star, Heart, Award, Users, MapPin, Globe };
const rupees = (n) => (n == null ? "-" : `₹ ${Number(n).toLocaleString("en-IN")}`);

const VendorContext = React.createContext(null);
const useVendor = () => React.useContext(VendorContext);

function StatusChip({ live }) {
  return live ? (
    <span className="vd-chip live"><Check size={14} /> Live</span>
  ) : (
    <span className="vd-chip wait"><Clock size={14} /> Waiting for approval</span>
  );
}

/* ---------- Overview ---------- */

function Overview() {
  const { data, user } = useVendor();
  const live = data.products.filter((p) => p.isActive).length;
  const waiting = data.products.length - live;

  return (
    <>
      <h1>Welcome, {user.name.split(" ")[0]}</h1>
      <p className="vd-sub">Manage your shop and products here.</p>

      {!data.user.isApproved && (
        <div className="vd-note" role="status">
          Your vendor account is waiting for approval. You can set up your shop and add products now.
          They appear on the Marketplace after we approve them.
        </div>
      )}

      {!data.shop && (
        <div className="vd-card vd-setup">
          <div>
            <h2>Set up your shop</h2>
            <p>Add your shop name and what you sell. This is how customers see you on the Marketplace.</p>
          </div>
          <Link to="/dashboard/shop" className="vd-btn dark">Set up shop</Link>
        </div>
      )}

      <div className="vd-stats">
        <div className="vd-stat"><strong>{live}</strong><span>Live products</span></div>
        <div className="vd-stat"><strong>{waiting}</strong><span>Waiting for approval</span></div>
        <div className="vd-stat"><strong>{data.products.length}</strong><span>All products</span></div>
      </div>

      <div className="vd-actions">
        <Link to="/dashboard/products/new" className="vd-btn dark"><Plus size={17} /> Add a product</Link>
        <Link to="/marketplace" className="vd-btn light">View the Marketplace</Link>
      </div>
    </>
  );
}

/* ---------- Products list ---------- */

function Products() {
  const { data, token, reload } = useVendor();
  const [error, setError] = React.useState("");
  const catName = (id) => data.categories.find((c) => c.id === id)?.title || "-";

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    setError("");
    try {
      await api(`/vendor/products/${p.id}`, { method: "DELETE", token });
      await reload();
    } catch (e) {
      setError(e.message || "Could not delete the product.");
    }
  };

  return (
    <>
      <div className="vd-head">
        <h1>My products</h1>
        <Link to="/dashboard/products/new" className="vd-btn dark"><Plus size={17} /> Add a product</Link>
      </div>

      {error && <div className="vd-error" role="alert">{error}</div>}

      {data.products.length === 0 ? (
        <div className="vd-card vd-empty">
          <Package size={34} strokeWidth={1.4} />
          <p>You have not added any products yet.</p>
          <Link to="/dashboard/products/new" className="vd-btn dark">Add your first product</Link>
        </div>
      ) : (
        <div className="vd-card vd-table-wrap">
          <table className="vd-table">
            <thead>
              <tr><th>Product</th><th>Category</th><th>Price</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {data.products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="vd-prod">
                      {p.imageUrl ? <img src={p.imageUrl} alt="" /> : <span className="vd-noimg"><ShoppingBag size={20} /></span>}
                      <strong>{p.name}</strong>
                    </div>
                  </td>
                  <td>{catName(p.categoryId)}</td>
                  <td>{rupees(p.price)}</td>
                  <td><StatusChip live={p.isActive} /></td>
                  <td className="vd-row-actions">
                    <Link to={`/dashboard/products/${p.id}`} className="vd-icon-btn" aria-label={`Edit ${p.name}`}><Pencil size={16} /></Link>
                    <button type="button" className="vd-icon-btn danger" onClick={() => remove(p)} aria-label={`Delete ${p.name}`}><Trash2 size={16} /></button>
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

/* ---------- Add / edit product (a page, not a pop-up) ---------- */

function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, token, reload } = useVendor();
  const existing = id ? data.products.find((p) => String(p.id) === String(id)) : null;

  const [form, setForm] = React.useState(() => ({
    name: existing?.name || "",
    categoryId: existing?.categoryId ?? "",
    tag: existing?.tag || "",
    price: existing?.price ?? "",
    description: existing?.description || "",
    imageUrl: existing?.imageUrl || ""
  }));
  const [busy, setBusy] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState("");

  if (id && !existing) {
    return (
      <>
        <h1>Product not found</h1>
        <p className="vd-sub">It may have been deleted. <Link to="/dashboard/products">Back to my products</Link></p>
      </>
    );
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const pickImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setError("The picture is larger than 5 MB."); return; }
    setError("");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api("/content/upload", { method: "POST", body: fd, token });
      setForm((f) => ({ ...f, imageUrl: res.url }));
    } catch (err) {
      setError(err.message || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.name.trim().length < 2) { setError("Enter the product name."); return; }
    setBusy(true);
    try {
      const body = {
        name: form.name.trim(),
        categoryId: form.categoryId === "" ? null : Number(form.categoryId),
        tag: form.tag.trim() || null,
        price: form.price === "" ? null : Number(form.price),
        description: form.description.trim() || null,
        imageUrl: form.imageUrl || null
      };
      if (existing) await api(`/vendor/products/${existing.id}`, { method: "PUT", body, token });
      else await api("/vendor/products", { method: "POST", body, token });
      await reload();
      navigate("/dashboard/products");
    } catch (err) {
      setError(err.message || "Could not save the product.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1>{existing ? "Edit product" : "Add a product"}</h1>
      {!existing && <p className="vd-sub">New products are shown on the Marketplace after we approve them.</p>}

      <form className="vd-card vd-form" onSubmit={submit} noValidate>
        <label>Product name *
          <input value={form.name} onChange={set("name")} maxLength={200} placeholder="For example, Bharatanatyam silk costume" />
        </label>

        <div className="vd-two">
          <label>Category
            <select value={form.categoryId} onChange={set("categoryId")}>
              <option value="">Choose a category</option>
              {data.categories.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </label>
          <label>Price (₹)
            <input type="number" min="0" step="1" value={form.price} onChange={set("price")} placeholder="Whole rupees" />
          </label>
        </div>

        <label>Short tag
          <input value={form.tag} onChange={set("tag")} maxLength={60} placeholder="For example, Rental or New" />
        </label>

        <label>Description
          <textarea rows={4} value={form.description} onChange={set("description")} maxLength={500} placeholder="Size, material, rental terms" />
        </label>

        <div className="vd-image">
          <span className="vd-label">Picture</span>
          <div className="vd-image-row">
            {form.imageUrl ? <img src={form.imageUrl} alt="Product" /> : <span className="vd-image-empty">No picture</span>}
            <div>
              <label className="vd-btn light vd-upload">
                {uploading ? "Uploading..." : form.imageUrl ? "Change picture" : "Upload picture"}
                <input type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={pickImage} disabled={uploading} hidden />
              </label>
              {form.imageUrl && (
                <button type="button" className="vd-link" onClick={() => setForm((f) => ({ ...f, imageUrl: "" }))}>Remove</button>
              )}
              <small>PNG, JPG, GIF or WEBP, up to 5 MB.</small>
            </div>
          </div>
        </div>

        {error && <div className="vd-error" role="alert">{error}</div>}

        <div className="vd-actions">
          <button type="submit" className="vd-btn dark" disabled={busy || uploading}>
            {busy ? "Saving..." : existing ? "Save changes" : "Add product"}
          </button>
          <Link to="/dashboard/products" className="vd-btn light">Cancel</Link>
        </div>
      </form>
    </>
  );
}

/* remounts the form when you move to another product */
function ProductFormRoute() {
  const { id } = useParams();
  return <ProductForm key={id || "new"} />;
}

/* ---------- My shop ---------- */

function Shop() {
  const { data, token, reload } = useVendor();
  const shop = data.shop;
  const [form, setForm] = React.useState({
    name: shop?.name || data.user.orgName || data.user.name || "",
    type: shop?.type || "",
    icon: shop?.icon || "ShoppingBag"
  });
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [saved, setSaved] = React.useState(false);
  const set = (key) => (e) => { setSaved(false); setForm((f) => ({ ...f, [key]: e.target.value })); };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSaved(false);
    if (form.name.trim().length < 2 || form.type.trim().length < 2) {
      setError("Enter the shop name and what you sell.");
      return;
    }
    setBusy(true);
    try {
      await api("/vendor/shop", { method: "PUT", body: { name: form.name.trim(), type: form.type.trim(), icon: form.icon }, token });
      await reload();
      setSaved(true);
    } catch (err) {
      setError(err.message || "Could not save your shop.");
    } finally {
      setBusy(false);
    }
  };

  const Icon = SHOP_ICONS[form.icon] || ShoppingBag;

  return (
    <>
      <h1>My shop</h1>
      <p className="vd-sub">This is how you appear on the Marketplace.</p>
      {shop && <p><StatusChip live={shop.isActive} /></p>}

      <form className="vd-card vd-form" onSubmit={submit} noValidate>
        <label>Shop name *
          <input value={form.name} onChange={set("name")} maxLength={200} />
        </label>
        <label>What you sell *
          <input value={form.type} onChange={set("type")} maxLength={200} placeholder="For example, Costumes and rentals" />
        </label>
        <label>Icon
          <select value={form.icon} onChange={set("icon")}>
            {Object.keys(SHOP_ICONS).map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>

        <div className="vd-preview" aria-label="Preview">
          <span className="vd-preview-icon"><Icon size={24} strokeWidth={1.6} /></span>
          <span><strong>{form.name || "Your shop"}</strong><small>{form.type || "What you sell"}</small></span>
        </div>

        {error && <div className="vd-error" role="alert">{error}</div>}
        {saved && <div className="vd-ok" role="status">Saved.</div>}

        <div className="vd-actions">
          <button type="submit" className="vd-btn dark" disabled={busy}>{busy ? "Saving..." : "Save shop"}</button>
        </div>
      </form>
    </>
  );
}

/* ---------- Frame ---------- */

function Frame() {
  return (
    <div className="vd-layout">
      <aside className="vd-side">
        <nav aria-label="Vendor dashboard">
          <NavLink end to="/dashboard"><LayoutDashboard size={18} /> Overview</NavLink>
          <NavLink to="/dashboard/products"><Package size={18} /> My products</NavLink>
          <NavLink to="/dashboard/orders"><ShoppingBag size={18} /> Orders</NavLink>
          <NavLink to="/dashboard/shop"><Store size={18} /> My shop</NavLink>
        </nav>
      </aside>
      <main className="vd-main"><Outlet /></main>
    </div>
  );
}

export default function VendorDashboard() {
  const { user, token, loading } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState("");
  const isVendor = String(user?.role || "").toUpperCase() === "VENDOR";

  const reload = React.useCallback(async () => {
    const d = await api("/vendor/me", { token });
    setData(d);
  }, [token]);

  React.useEffect(() => {
    if (loading) return; // still checking the saved login after a page refresh
    if (!user) { navigate("/login", { replace: true }); return; }
    if (!isVendor) return;
    reload().catch((e) => setError(e.message || "Could not load your dashboard."));
  }, [loading, user, isVendor, reload, navigate]);

  let body;
  if (loading) body = <div className="vd-center"><p className="vd-sub">Loading your dashboard...</p></div>;
  else if (!user) body = null;
  else if (!isVendor) {
    body = (
      <div className="vd-center">
        <h1>This area is for vendors</h1>
        <p className="vd-sub">Create a vendor account to sell on the Marketplace.</p>
        <Link to="/register?role=vendor" className="vd-btn dark">Register as a vendor</Link>
      </div>
    );
  } else if (error) {
    body = <div className="vd-center"><div className="vd-error" role="alert">{error}</div></div>;
  } else if (!data) {
    body = <div className="vd-center"><p className="vd-sub">Loading your dashboard...</p></div>;
  } else {
    body = (
      <VendorContext.Provider value={{ data, token, user, reload }}>
        <Routes>
          <Route element={<Frame />}>
            <Route index element={<Overview />} />
            <Route path="products" element={<Products />} />
            <Route path="products/new" element={<ProductFormRoute />} />
            <Route path="products/:id" element={<ProductFormRoute />} />
            <Route path="shop" element={<Shop />} />
            <Route path="orders" element={<VendorOrders />} />
            <Route path="*" element={<Overview />} />
          </Route>
        </Routes>
      </VendorContext.Provider>
    );
  }

  return (
    <div className="ev-page vd-page">
      <PageHeader active="marketplace" />
      {body}
      <SiteFooter />
    </div>
  );
}
