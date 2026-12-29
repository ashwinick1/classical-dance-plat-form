import React from "react";
import { Link, NavLink, Navigate, useNavigate, useParams } from "react-router-dom";
import { LayoutDashboard, UserRound, Ticket, ClipboardCheck, ShoppingBag, Heart, LogOut, Store, CalendarDays, ShoppingCart } from "lucide-react";
import { api } from "./api";
import { useAuth } from "./AuthContext";
import { PageHeader } from "./SharedLayout";
import SiteFooter from "./SiteFooter";
import { useWishlist } from "./ShopStore";
import "./EventsPage.css";
import "./Shop.css";
import "./Account.css";

const rupees = (n) => `₹ ${Number(n || 0).toLocaleString("en-IN")}`;
const when = (d) => { try { return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); } catch { return ""; } };
const ORDER_TEXT = { PAID: "Paid", PACKED: "Packed", SHIPPED: "Shipped", DELIVERED: "Delivered", CANCELLED: "Cancelled" };
const BOOKING_TEXT = { NEW: "Pending", CONFIRMED: "Confirmed", CANCELLED: "Cancelled" };
const tone = (s) => (s === "CONFIRMED" || s === "DELIVERED" ? "good" : s === "CANCELLED" ? "bad" : "wait");

function useData(token) {
  const [bookings, setBookings] = React.useState(null);
  const [orders, setOrders] = React.useState(null);
  const [error, setError] = React.useState("");
  React.useEffect(() => {
    api("/content/account/bookings", { token }).then((d) => setBookings(d.bookings)).catch((e) => { setBookings([]); setError(e.message); });
    api("/content/shop/orders", { token }).then((d) => setOrders(d.orders)).catch((e) => { setOrders([]); setError(e.message); });
  }, [token]);
  return { bookings, orders, error };
}

function Empty({ text, to, label }) {
  return (
    <div className="ma-empty">
      <p>{text}</p>
      <Link to={to} className="sh-btn gold">{label}</Link>
    </div>
  );
}

function BookingRow({ b }) {
  return (
    <div className="ma-row">
      <span className={`ma-dot ${tone(b.status)}`} />
      <div className="ma-row-main">
        <strong>{b.event?.title || "Event"}</strong>
        <span>{[b.event?.dateLabel, b.event?.location].filter(Boolean).join(" · ")}</span>
      </div>
      <span className="ma-row-side">
        {b.kind === "BOOKING" ? `${b.seats} ${b.seats === 1 ? "seat" : "seats"}` : "Registered"}
        {b.paymentStatus === "PAID" ? ` · ${rupees(b.amount)}` : ""}
      </span>
      <span className={`ma-pill ${tone(b.status)}`}>{BOOKING_TEXT[b.status] || b.status}</span>
    </div>
  );
}

function OrderRow({ o }) {
  return (
    <div className="ma-row">
      <span className={`ma-dot ${tone(o.status)}`} />
      <div className="ma-row-main">
        <strong>{o.orderNo}</strong>
        <span>{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</span>
      </div>
      <span className="ma-row-side">{when(o.createdAt)} · {rupees(o.total)}</span>
      <span className={`ma-pill ${tone(o.status)}`}>{ORDER_TEXT[o.status] || o.status}</span>
    </div>
  );
}

function Dashboard({ user, data }) {
  const wish = useWishlist();
  const { bookings, orders } = data;
  const b = bookings || [];
  const o = orders || [];
  const tickets = b.filter((x) => x.kind === "BOOKING").length;
  const pending = b.filter((x) => x.status === "NEW").length;
  const spent = o.filter((x) => x.status !== "CANCELLED").reduce((t, x) => t + x.total, 0);
  const tiles = [
    ["Event bookings", b.length, `${tickets} ${tickets === 1 ? "ticket" : "tickets"} · ${b.length - tickets} ${b.length - tickets === 1 ? "registration" : "registrations"}`, Ticket],
    ["Awaiting confirmation", pending, "Organizers will confirm", ClipboardCheck],
    ["Orders placed", o.length, `${wish.ids.length} in your wishlist`, ShoppingBag],
    ["Total spent", rupees(spent), "On products", ShoppingCart],
  ];
  const loading = !bookings || !orders;
  return (
    <>
      <p className="ma-welcome">Welcome back, <strong>{(user.name || "").trim().split(/\s+/)[0]}</strong>. Here is what you have booked and bought.</p>
      <div className="ma-tiles">
        {tiles.map(([label, value, note, Icon]) => (
          <div className="ma-tile" key={label}>
            <Icon size={18} className="ma-tile-icon" />
            <span className="ma-tile-label">{label}</span>
            <strong>{loading ? "–" : value}</strong>
            <span className="ma-tile-note">{note}</span>
          </div>
        ))}
      </div>
      <div className="ma-two">
        <section className="ma-card">
          <div className="ma-card-head"><h3>Event bookings</h3><Link to="/account/bookings">View all</Link></div>
          {loading ? <p className="sh-note">Loading...</p> : b.length ? b.slice(0, 5).map((x) => <BookingRow b={x} key={x.id} />) : <Empty text="No event bookings yet." to="/events" label="See events" />}
        </section>
        <section className="ma-card">
          <div className="ma-card-head"><h3>Products ordered</h3><Link to="/account/orders">View all</Link></div>
          {loading ? <p className="sh-note">Loading...</p> : o.length ? o.slice(0, 5).map((x) => <OrderRow o={x} key={x.id} />) : <Empty text="No orders yet." to="/marketplace" label="Go to the Marketplace" />}
        </section>
      </div>
      <section className="ma-card">
        <div className="ma-card-head"><h3>Quick actions</h3></div>
        <div className="ma-actions">
          <Link to="/events"><CalendarDays size={20} /> Book an event</Link>
          <Link to="/marketplace"><Store size={20} /> Shop the Marketplace</Link>
          <Link to="/wishlist"><Heart size={20} /> My wishlist</Link>
          <Link to="/cart"><ShoppingCart size={20} /> My cart</Link>
        </div>
      </section>
    </>
  );
}

function Profile({ user }) {
  const rows = [
    ["Name", user.name],
    ["Email", user.email || "Not added"],
    ["Phone", user.phone || "Not added"],
    ["Account type", user.role === "VENDOR" ? "Vendor" : user.role === "ADMIN" ? "Admin" : "Member"],
  ];
  return (
    <section className="ma-card">
      {rows.map(([k, v]) => (
        <div className="ma-field" key={k}><span>{k}</span><strong>{v}</strong></div>
      ))}
    </section>
  );
}

function BookingList({ data, kind }) {
  if (!data.bookings) return <p className="sh-note">Loading...</p>;
  const list = data.bookings.filter((b) => b.kind === kind);
  return (
    <section className="ma-card">
      {list.length ? list.map((b) => (
        <div key={b.id} className="ma-block">
          <BookingRow b={b} />
          <p className="sh-note">{kind === "BOOKING" ? "Booked" : "Registered"} on {when(b.createdAt)}</p>
        </div>
      )) : <Empty text={kind === "BOOKING" ? "You have not booked any event tickets yet." : "You have not registered for any events yet."} to="/events" label="See events" />}
    </section>
  );
}

function OrderList({ data }) {
  if (!data.orders) return <p className="sh-note">Loading...</p>;
  if (!data.orders.length) return <section className="ma-card"><Empty text="You have not bought anything yet." to="/marketplace" label="Go to the Marketplace" /></section>;
  return data.orders.map((o) => (
    <section className="ma-card" key={o.id}>
      <OrderRow o={o} />
      {o.items.map((i) => (
        <div className="ma-item" key={i.id}>
          {i.imageUrl ? <img src={i.imageUrl} alt="" /> : <span className="ma-item-ph" />}
          <span>{i.name} × {i.qty}</span>
          <span>{rupees(i.price * i.qty)}</span>
        </div>
      ))}
      <p className="sh-note">Delivering to {o.name}, {o.address}, {o.city}, {o.state} {o.pincode}</p>
    </section>
  ));
}

export function AccountPage() {
  const { tab } = useParams();
  const navigate = useNavigate();
  const { user, token, loading, logout } = useAuth();
  const data = useData(token);

  if (loading) return <div className="ev-page sh-page"><PageHeader /><main className="sh-main"><p className="sh-note">Loading...</p></main></div>;
  if (!user) return <Navigate to="/login" replace />;

  const menu = [
    ["", "My Dashboard", LayoutDashboard],
    ["profile", "My Profile", UserRound],
    ["bookings", "My Event Bookings", Ticket],
    ["registrations", "My Event Registrations", ClipboardCheck],
    ["orders", "My Orders / Products", ShoppingBag],
  ];
  if (!menu.some(([k]) => k === (tab || ""))) return <Navigate to="/account" replace />;
  const titles = { "": "My Dashboard", profile: "My Profile", bookings: "My Event Bookings", registrations: "My Event Registrations", orders: "My Orders / Products" };

  let body;
  if (!tab) body = <Dashboard user={user} data={data} />;
  else if (tab === "profile") body = <Profile user={user} />;
  else if (tab === "bookings") body = <BookingList data={data} kind="BOOKING" />;
  else if (tab === "registrations") body = <BookingList data={data} kind="REGISTRATION" />;
  else body = <OrderList data={data} />;

  return (
    <div className="ev-page sh-page">
      <PageHeader />
      <main className="sh-main wide">
        <div className="ma-layout">
          <nav className="ma-menu" aria-label="My account">
            <div className="ma-hello"><span className="ma-avatar"><UserRound size={22} /></span><div><strong>{user.name}</strong><span>{user.role === "VENDOR" ? "Vendor" : "Member"}</span></div></div>
            <small>Menu</small>
            {menu.map(([k, label, Icon]) => (
              <NavLink key={k} end to={k ? `/account/${k}` : "/account"} className={({ isActive }) => (isActive ? "on" : undefined)}>
                <Icon size={18} /> {label}
              </NavLink>
            ))}
            <Link to="/wishlist"><Heart size={18} /> My Wishlist</Link>
            {user.role === "VENDOR" && <Link to="/dashboard"><Store size={18} /> Vendor dashboard</Link>}
            <button type="button" onClick={() => { logout(); navigate("/"); }}><LogOut size={18} /> Log out</button>
          </nav>
          <section className="ma-panel">
            <h1 className="ma-title">{titles[tab || ""]}</h1>
            {data.error && <div className="sh-error" role="alert">{data.error}</div>}
            {body}
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
