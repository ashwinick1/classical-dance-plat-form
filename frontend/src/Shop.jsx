import React from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ShoppingCart, Heart } from "lucide-react";

import { api } from "./api";
import { useAuth } from "./AuthContext";
import { PageHeader } from "./SharedLayout";
import SiteFooter from "./SiteFooter";
import "./EventsPage.css";
import { useCart, useWishlist } from "./ShopStore";
import "./MarketplacePage.css";
import "./Shop.css";

const rupees = (n) => `₹ ${Number(n || 0).toLocaleString("en-IN")}`;
const when = (d) => { try { return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); } catch { return ""; } };

export { useCart };

/* "Add to cart" button used on the Marketplace product cards */
export function AddToCart({ product }) {
  const { add } = useCart();
  const [done, setDone] = React.useState(false);
  React.useEffect(() => { if (!done) return undefined; const t = setTimeout(() => setDone(false), 2500); return () => clearTimeout(t); }, [done]);
  return (
    <div className="sh-add">
      <button type="button" className="sh-btn gold" onClick={() => { add(product, 1); setDone(true); }}>
        {done ? "Added ✓" : "Add to cart"}
      </button>
      {done && <Link to="/cart" className="sh-link">View cart</Link>}
    </div>
  );
}

/* floating cart button, shown on every page while the cart has something in it */
export function CartFab() {
  const { count, total } = useCart();
  const { pathname } = useLocation();
  if (!count || /^\/(cart|checkout|my-orders|admin|dashboard)/.test(pathname)) return null;
  return (
    <Link to="/cart" className="sh-fab" aria-label={`Cart, ${count} items`}>
      <ShoppingCart size={20} /> <span>Cart ({count})</span> <strong>{rupees(total)}</strong>
    </Link>
  );
}

function Shell({ children, title, wide }) {
  return (
    <div className="ev-page sh-page">
      <PageHeader active="marketplace" />
      <main className={`sh-main${wide ? " wide" : ""}`}>
        <h1 className="sh-title">{title}</h1>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

/* ================= /marketplace/category/:id ================= */

export function CategoryPage() {
  const { id } = useParams();
  const wish = useWishlist();
  const [data, setData] = React.useState(null);
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => { api("/content/marketplace").then(setData).catch(() => setFailed(true)); }, []);
  const cats = data?.categories || [];
  const cat = cats.find((c) => String(c.id) === String(id));
  const products = (data?.products || []).filter((p) => cat && p.categoryId === cat.id);

  if (failed) return <Shell title="Category"><div className="sh-error" role="alert">Could not load this category. Please try again.</div></Shell>;
  if (!data) return <Shell title="Category"><p className="sh-note">Loading...</p></Shell>;
  if (!cat) return <Shell title="Category"><div className="sh-card sh-empty"><p>This category is not available any more.</p><Link to="/marketplace" className="sh-btn gold">Back to the Marketplace</Link></div></Shell>;
  return (
    <Shell title={cat.title} wide>
      {cat.text && <p className="sh-desc sh-catintro">{cat.text}</p>}
      <div className="sh-catbar" aria-label="All categories">
        {cats.map((c) => (
          <Link key={c.id} to={`/marketplace/category/${c.id}`} className={`sh-catchip${c.id === cat.id ? " on" : ""}`} aria-current={c.id === cat.id ? "page" : undefined}>{c.title}</Link>
        ))}
      </div>
      {products.length === 0 ? (
        <div className="sh-card sh-empty"><p>No listings in {cat.title} yet. Vendors can add theirs by registering.</p><Link to="/marketplace" className="sh-btn gold">Back to the Marketplace</Link></div>
      ) : (
        <div className="sh-catgrid">
          {products.map((p) => (
            <article className="mp-product" key={p.id}>
              <div className="mp-product-img">
                <Link to={`/marketplace/product/${p.id}`}>{p.imageUrl ? <img src={p.imageUrl} alt={p.name} loading="lazy" /> : <span className="sh-noimg big" />}</Link>
                <button type="button" className={`mp-heart ${wish.has(p.id) ? "on" : ""}`} aria-label={wish.has(p.id) ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={wish.has(p.id)} onClick={() => wish.toggle(p.id)}>
                  <Heart size={16} fill={wish.has(p.id) ? "currentColor" : "none"} />
                </button>
              </div>
              <div className="mp-product-body">
                <h3><Link to={`/marketplace/product/${p.id}`}>{p.name}</Link></h3>
                <div className="mp-product-meta">
                  {p.tag ? <span className="mp-chip">{p.tag}</span> : <span />}
                  {p.price != null && <span className="mp-price">{rupees(p.price)}</span>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <p><Link to="/marketplace" className="sh-link">← Back to the Marketplace</Link></p>
    </Shell>
  );
}

/* ================= /marketplace/product/:id ================= */

export function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const wish = useWishlist();
  const [data, setData] = React.useState(null);
  const [failed, setFailed] = React.useState(false);
  const [qty, setQty] = React.useState(1);
  const [added, setAdded] = React.useState(false);
  React.useEffect(() => {
    api("/content/marketplace").then(setData).catch(() => setFailed(true));
  }, []);
  const product = (data?.products || []).find((p) => String(p.id) === String(id));
  const category = product && (data?.categories || []).find((c) => c.id === product.categoryId);
  const canBuy = product && Number(product.price) > 0;

  let body;
  if (failed) body = <div className="sh-error" role="alert">Could not load this product. Please try again.</div>;
  else if (!data) body = <p className="sh-note">Loading...</p>;
  else if (!product) body = <div className="sh-card sh-empty"><p>This product is not available any more.</p><Link to="/marketplace" className="sh-btn gold">Back to the Marketplace</Link></div>;
  else {
    body = (
      <div className="sh-product">
        <div className="sh-product-img">{product.imageUrl ? <img src={product.imageUrl} alt={product.name} /> : <span className="sh-noimg big" />}</div>
        <div className="sh-product-info">
          <div className="sh-chips">
            {product.tag && <span className="sh-chip">{product.tag}</span>}
            {category && category.title !== product.tag && <span className="sh-chip">{category.title}</span>}
          </div>
          <h1 className="sh-title">{product.name}</h1>
          {canBuy ? <p className="sh-price">{rupees(product.price)}</p> : <p className="sh-note">Price on request</p>}
          {product.description && <p className="sh-desc">{product.description}</p>}
          <button type="button" className={`sh-wish ${wish.has(product.id) ? "on" : ""}`} aria-pressed={wish.has(product.id)} onClick={() => wish.toggle(product.id)}>
            <Heart size={18} fill={wish.has(product.id) ? "currentColor" : "none"} /> {wish.has(product.id) ? "Saved to wishlist" : "Save to wishlist"}
          </button>
          {canBuy && (
            <>
              <div className="sh-buyrow">
                <span>Quantity</span>
                <div className="sh-qty">
                  <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="One less">−</button>
                  <span>{qty}</span>
                  <button type="button" onClick={() => setQty((q) => Math.min(10, q + 1))} aria-label="One more" disabled={qty >= 10}>+</button>
                </div>
              </div>
              <div className="sh-buttons">
                <button type="button" className="sh-btn gold" onClick={() => { add(product, qty); setAdded(true); }}>{added ? "Added ✓" : "Add to cart"}</button>
                <button type="button" className="sh-btn" onClick={() => { add(product, qty); navigate("/checkout"); }}>Buy now</button>
              </div>
              {added && <Link to="/cart" className="sh-link">View cart</Link>}
            </>
          )}
          <Link to="/marketplace" className="sh-link">← Back to the Marketplace</Link>
        </div>
      </div>
    );
  }
  return <div className="ev-page sh-page"><PageHeader active="marketplace" /><main className="sh-main">{body}</main><SiteFooter /></div>;
}

/* ================= /wishlist ================= */

export function WishlistPage() {
  const wish = useWishlist();
  const [data, setData] = React.useState(null);
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => { api("/content/marketplace").then(setData).catch(() => setFailed(true)); }, []);
  const saved = (data?.products || []).filter((p) => wish.has(p.id));
  let body;
  if (failed) body = <div className="sh-error" role="alert">Could not load your wishlist. Please try again.</div>;
  else if (!wish.count) body = <div className="sh-card sh-empty"><p>Your wishlist is empty. Tap the heart on a product to save it here.</p><Link to="/marketplace" className="sh-btn gold">Go to the Marketplace</Link></div>;
  else if (!data) body = <p className="sh-note">Loading...</p>;
  else if (!saved.length) body = <div className="sh-card sh-empty"><p>The products you saved are not available any more.</p><Link to="/marketplace" className="sh-btn gold">Go to the Marketplace</Link></div>;
  else {
    body = (
      <div className="sh-wishgrid">
        {saved.map((p) => (
          <div className="sh-card sh-wishcard" key={p.id}>
            <Link to={`/marketplace/product/${p.id}`} className="sh-wishimg">{p.imageUrl ? <img src={p.imageUrl} alt={p.name} /> : <span className="sh-noimg big" />}</Link>
            <Link to={`/marketplace/product/${p.id}`} className="sh-wishname">{p.name}</Link>
            {p.price > 0 && <strong>{rupees(p.price)}</strong>}
            <div className="sh-buttons">
              <Link to={`/marketplace/product/${p.id}`} className="sh-btn gold">View</Link>
              <button type="button" className="sh-btn" onClick={() => wish.remove(p.id)}>Remove</button>
            </div>
          </div>
        ))}
      </div>
    );
  }
  return <Shell title="My wishlist">{body}</Shell>;
}

/* ================= /cart ================= */

export function CartPage() {
  const { items: list, total, setQty, remove } = useCart();
  if (!list.length) {
    return (
      <Shell title="Your cart">
        <div className="sh-card sh-empty">
          <p>Your cart is empty.</p>
          <Link to="/marketplace" className="sh-btn gold">Go to the Marketplace</Link>
        </div>
      </Shell>
    );
  }
  return (
    <Shell title="Your cart">
      <div className="sh-grid">
        <div className="sh-card">
          {list.map((x) => (
            <div className="sh-line" key={x.id}>
              {x.imageUrl ? <img src={x.imageUrl} alt="" /> : <span className="sh-noimg" />}
              <div className="sh-line-body">
                <strong>{x.name}</strong>
                <span>{rupees(x.price)}</span>
              </div>
              <div className="sh-qty" aria-label={`Quantity of ${x.name}`}>
                <button type="button" onClick={() => setQty(x.id, x.qty - 1)} aria-label="One less">−</button>
                <span>{x.qty}</span>
                <button type="button" onClick={() => setQty(x.id, x.qty + 1)} aria-label="One more" disabled={x.qty >= 10}>+</button>
              </div>
              <strong className="sh-line-total">{rupees(x.price * x.qty)}</strong>
              <button type="button" className="sh-x" onClick={() => remove(x.id)} aria-label={`Remove ${x.name}`}>Remove</button>
            </div>
          ))}
        </div>
        <aside className="sh-card sh-summary">
          <div className="sh-row"><span>Total</span><strong>{rupees(total)}</strong></div>
          <p className="sh-note">Delivery details are added in the next step.</p>
          <Link to="/checkout" className="sh-btn gold block">Checkout</Link>
          <Link to="/marketplace" className="sh-link">Keep shopping</Link>
        </aside>
      </div>
    </Shell>
  );
}

/* ================= /checkout ================= */

function loadRazorpay() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve(window.Razorpay);
    const el = document.createElement("script");
    el.src = "https://checkout.razorpay.com/v1/checkout.js";
    el.onload = () => resolve(window.Razorpay);
    el.onerror = () => reject(new Error("Could not load the payment window. Check your internet and try again."));
    document.body.appendChild(el);
  });
}

export function CheckoutPage() {
  const { user, token, loading } = useAuth();
  const { items: list, total, clear } = useCart();
  const [form, setForm] = React.useState({ name: "", phone: "", address: "", city: "", state: "", pincode: "" });
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [done, setDone] = React.useState(null);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  React.useEffect(() => { if (user?.name) setForm((f) => (f.name ? f : { ...f, name: user.name })); }, [user]);

  if (done) {
    return (
      <Shell title="Thank you!">
        <div className="sh-card sh-empty">
          <p>Your payment was received. Your order number is <strong>{done}</strong>.</p>
          <Link to="/my-orders" className="sh-btn gold">See my orders</Link>
          <Link to="/marketplace" className="sh-link">Back to the Marketplace</Link>
        </div>
      </Shell>
    );
  }
  if (!list.length) return <Shell title="Checkout"><div className="sh-card sh-empty"><p>Your cart is empty.</p><Link to="/marketplace" className="sh-btn gold">Go to the Marketplace</Link></div></Shell>;
  if (loading) return <Shell title="Checkout"><p className="sh-note">Loading...</p></Shell>;
  if (!user) {
    return (
      <Shell title="Checkout">
        <div className="sh-card sh-empty">
          <p>Please log in to place your order. Your cart will be waiting for you.</p>
          <Link to="/login" className="sh-btn gold">Log in</Link>
          <Link to="/register" className="sh-link">Create an account</Link>
        </div>
      </Shell>
    );
  }

  const pay = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const o = await api("/content/shop/checkout", {
        method: "POST",
        token,
        body: { ...form, items: list.map((x) => ({ productId: x.id, qty: x.qty })) },
      });
      const Razorpay = await loadRazorpay();
      const box = new Razorpay({
        key: o.keyId,
        amount: o.amount,
        currency: o.currency,
        order_id: o.razorpayOrderId,
        name: "Classical Dance Marketplace",
        description: `Order ${o.orderNo}`,
        prefill: { name: form.name, contact: form.phone, email: user?.email || "" },
        theme: { color: "#064b4b" },
        handler: async (res) => {
          try {
            const v = await api("/content/shop/verify", {
              method: "POST",
              token,
              body: { razorpayOrderId: res.razorpay_order_id, paymentId: res.razorpay_payment_id, signature: res.razorpay_signature },
            });
            clear();
            setDone(v.orderNo);
          } catch (err) {
            setError(err.message);
            setBusy(false);
          }
        },
        modal: { ondismiss: () => { setBusy(false); setError("The payment was not completed. Your cart is saved, you can try again."); } },
      });
      box.open();
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setBusy(false);
    }
  };

  return (
    <Shell title="Checkout">
      <form className="sh-grid" onSubmit={pay}>
        <div className="sh-card">
          <h2 className="sh-h2">Delivery details</h2>
          {error && <div className="sh-error" role="alert">{error}</div>}
          <label className="sh-field"><span>Full name</span><input value={form.name} onChange={set("name")} required maxLength={120} autoComplete="name" /></label>
          <label className="sh-field"><span>Phone</span><input value={form.phone} onChange={set("phone")} required maxLength={18} inputMode="tel" autoComplete="tel" /></label>
          <label className="sh-field"><span>Address</span><textarea rows={3} value={form.address} onChange={set("address")} required maxLength={400} autoComplete="street-address" /></label>
          <div className="sh-two">
            <label className="sh-field"><span>City</span><input value={form.city} onChange={set("city")} required maxLength={100} autoComplete="address-level2" /></label>
            <label className="sh-field"><span>State</span><input value={form.state} onChange={set("state")} required maxLength={100} autoComplete="address-level1" /></label>
          </div>
          <label className="sh-field"><span>Pincode</span><input value={form.pincode} onChange={set("pincode")} required maxLength={6} inputMode="numeric" autoComplete="postal-code" /></label>
        </div>
        <aside className="sh-card sh-summary">
          <h2 className="sh-h2">Your order</h2>
          {list.map((x) => <div className="sh-row small" key={x.id}><span>{x.name} × {x.qty}</span><span>{rupees(x.price * x.qty)}</span></div>)}
          <div className="sh-row total"><span>Total</span><strong>{rupees(total)}</strong></div>
          <button type="submit" className="sh-btn gold block" disabled={busy}>{busy ? "Please wait..." : `Pay ${rupees(total)}`}</button>
          <p className="sh-note">You pay securely with Razorpay (UPI, cards, netbanking, wallets).</p>
          <Link to="/cart" className="sh-link">Back to cart</Link>
        </aside>
      </form>
    </Shell>
  );
}

/* ================= /my-orders ================= */

const STATUS_TEXT = { PAID: "Paid", PACKED: "Packed", SHIPPED: "Shipped", DELIVERED: "Delivered", CANCELLED: "Cancelled", PENDING_PAYMENT: "Waiting for payment" };

export function MyOrdersPage() {
  const { user, token, loading } = useAuth();
  const [orders, setOrders] = React.useState(null);
  const [error, setError] = React.useState("");
  React.useEffect(() => {
    if (!token) return;
    api("/content/shop/orders", { token }).then((d) => setOrders(d.orders)).catch((e) => setError(e.message));
  }, [token]);
  let body;
  if (loading) body = <p className="sh-note">Loading...</p>;
  else if (!user) body = <div className="sh-card sh-empty"><p>Please log in to see your orders.</p><Link to="/login" className="sh-btn gold">Log in</Link></div>;
  else if (error) body = <div className="sh-error" role="alert">{error}</div>;
  else if (!orders) body = <p className="sh-note">Loading...</p>;
  else if (!orders.length) body = <div className="sh-card sh-empty"><p>You have not placed any orders yet.</p><Link to="/marketplace" className="sh-btn gold">Go to the Marketplace</Link></div>;
  else {
    body = orders.map((o) => (
      <div className="sh-card sh-order" key={o.id}>
        <div className="sh-order-head">
          <strong>{o.orderNo}</strong>
          <span>{when(o.createdAt)}</span>
          <span className={`sh-chip ${o.status.toLowerCase()}`}>{STATUS_TEXT[o.status] || o.status}</span>
          <strong className="sh-order-total">{rupees(o.total)}</strong>
        </div>
        {o.items.map((i) => <div className="sh-row small" key={i.id}><span>{i.name} × {i.qty}</span><span>{rupees(i.price * i.qty)}</span></div>)}
        <p className="sh-note">Delivering to {o.name}, {o.address}, {o.city}, {o.state} {o.pincode}</p>
      </div>
    ));
  }
  return <Shell title="My orders">{body}</Shell>;
}

/* ================= admin: Orders ================= */

export function AdminOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = React.useState(null);
  const [error, setError] = React.useState("");
  const [msg, setMsg] = React.useState("");
  const load = React.useCallback(() => api("/admin/shop/orders", { token }).then((d) => setOrders(d.orders)).catch((e) => setError(e.message)), [token]);
  React.useEffect(() => { load(); }, [load]);
  const setStatus = async (o, status) => {
    setMsg("");
    try {
      const d = await api(`/admin/shop/orders/${o.id}`, { method: "PUT", token, body: { status } });
      setOrders((list) => list.map((x) => (x.id === o.id ? d.order : x)));
      setMsg(`${o.orderNo} is now ${STATUS_TEXT[status] || status}.`);
    } catch (e) { setError(e.message); }
  };
  return (
    <>
      <h1 className="ad-h1">Orders</h1>
      <p className="ad-sub">Paid orders from the Marketplace. Change the status as you pack and ship.</p>
      {error && <div className="ad-alert" role="alert">{error}</div>}
      {msg && <div className="ad-ok" role="status">{msg}</div>}
      {!orders ? <p>Loading...</p> : !orders.length ? <div className="ad-panel"><p>No orders yet.</p></div> : (
        <div className="ad-panel" style={{ overflowX: "auto" }}>
          <table className="ad-table">
            <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.orderNo}</strong></td>
                  <td>{when(o.createdAt)}</td>
                  <td>{o.name}<br /><small>{o.phone}</small><br /><small>{o.address}, {o.city}, {o.state} {o.pincode}</small></td>
                  <td>{o.items.map((i) => <div key={i.id}>{i.name} × {i.qty}</div>)}</td>
                  <td>{rupees(o.total)}</td>
                  <td>
                    <select value={o.status} onChange={(e) => setStatus(o, e.target.value)} aria-label={`Status of ${o.orderNo}`}>
                      {Object.entries(STATUS_TEXT).filter(([k]) => k !== "PENDING_PAYMENT" || o.status === k).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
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

/* ================= vendor dashboard: Orders ================= */

export function VendorOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = React.useState(null);
  const [error, setError] = React.useState("");
  React.useEffect(() => { api("/vendor/orders", { token }).then((d) => setOrders(d.orders)).catch((e) => setError(e.message)); }, [token]);
  return (
    <>
      <h1>Orders</h1>
      <p className="vd-sub">Paid orders that include your products. Pack and send them to the address shown.</p>
      {error && <div className="vd-error" role="alert">{error}</div>}
      {!orders ? <p className="vd-sub">Loading...</p> : !orders.length ? <div className="vd-card"><p className="vd-sub">No orders yet.</p></div> : orders.map((o) => (
        <div className="vd-card" key={o.orderNo} style={{ marginBottom: 14 }}>
          <p><strong>{o.orderNo}</strong> · {when(o.createdAt)} · {STATUS_TEXT[o.status] || o.status}</p>
          {o.items.map((i, n) => <div key={n}>{i.name} × {i.qty} — {rupees(i.price * i.qty)}</div>)}
          <p><strong>Your total: {rupees(o.subtotal)}</strong></p>
          <p className="vd-sub">Send to: {o.customer.name}, {o.customer.phone}, {o.customer.address}, {o.customer.city}, {o.customer.state} {o.customer.pincode}</p>
        </div>
      ))}
    </>
  );
}
