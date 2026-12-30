import React from "react";
import { Link, NavLink, Navigate, useNavigate, useParams } from "react-router-dom";
import { LayoutDashboard, UserRound, Ticket, ClipboardCheck, ShoppingBag, Heart, LogOut, Store, CalendarDays, ShoppingCart, Bell, BookOpen, Star, CircleHelp, Settings, Link2 } from "lucide-react";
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
/* ---- the menu on the left: edited by the admin in Admin > Account menu ---- */
export const ACCOUNT_ICONS = {
  dashboard: ["Dashboard", LayoutDashboard], profile: ["Person", UserRound], ticket: ["Ticket", Ticket],
  clipboard: ["Clipboard", ClipboardCheck], orders: ["Bag", ShoppingBag], heart: ["Heart", Heart],
  store: ["Shop", Store], calendar: ["Calendar", CalendarDays], cart: ["Cart", ShoppingCart], bell: ["Bell", Bell],
  book: ["Book", BookOpen], star: ["Star", Star], help: ["Help", CircleHelp], settings: ["Settings", Settings], link: ["Link", Link2],
};
export const ACCOUNT_DEFAULT_MENU = [
  { id: 1, label: "My Dashboard", url: "/account", icon: "dashboard", showFor: "all" },
  { id: 2, label: "My Profile", url: "/account/profile", icon: "profile", showFor: "all" },
  { id: 3, label: "My Event Bookings", url: "/account/bookings", icon: "ticket", showFor: "all" },
  { id: 4, label: "My Event Registrations", url: "/account/registrations", icon: "clipboard", showFor: "all" },
  { id: 5, label: "My Orders / Products", url: "/account/orders", icon: "orders", showFor: "all" },
  { id: 6, label: "My Wishlist", url: "/wishlist", icon: "heart", showFor: "all" },
  { id: 7, label: "Vendor dashboard", url: "/dashboard", icon: "store", showFor: "vendor" },
];
const MENU_KEY = "cdp_account_menu";
const readMenu = () => { try { const v = JSON.parse(localStorage.getItem(MENU_KEY) || "null"); return Array.isArray(v) && v.length ? v : null; } catch { return null; } };
function useAccountMenu() {
  const [items, setItems] = React.useState(readMenu);
  React.useEffect(() => {
    api("/content/account-menu").then((d) => {
      const list = Array.isArray(d.items) && d.items.length ? d.items : null;
      setItems(list);
      try { list ? localStorage.setItem(MENU_KEY, JSON.stringify(list)) : localStorage.removeItem(MENU_KEY); } catch { /* storage unavailable */ }
    }).catch(() => {});
  }, []);
  return items || ACCOUNT_DEFAULT_MENU;
}
const canSee = (item, user) => item.showFor === "vendor" ? user?.role === "VENDOR" : item.showFor === "admin" ? user?.role === "ADMIN" : true;
const safeHref = (u) => typeof u === "string" && ((u.startsWith("/") && !u.startsWith("//")) || /^https?:\/\/\S+$/i.test(u));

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

const ticketNo = (b) => `CDP-T-${String(b.id).padStart(6, "0")}`;
const hasTicket = (b) => b.kind === "BOOKING" && (b.paymentStatus === "PAID" || b.status === "CONFIRMED");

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

function ChangePassword({ token }) {
  const [f, setF] = React.useState({ currentPassword: "", newPassword: "", again: "" });
  const [msg, setMsg] = React.useState({ type: "", text: "" });
  const [busy, setBusy] = React.useState(false);
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  const submit = async (e) => {
    e.preventDefault();
    if (f.newPassword !== f.again) return setMsg({ type: "error", text: "The two new passwords do not match." });
    setBusy(true); setMsg({ type: "", text: "" });
    try {
      const d = await api("/content/account/change-password", { method: "POST", token, body: { currentPassword: f.currentPassword, newPassword: f.newPassword } });
      setMsg({ type: "ok", text: d.message || "Your password has been changed." });
      setF({ currentPassword: "", newPassword: "", again: "" });
    } catch (err) { setMsg({ type: "error", text: err.message }); }
    setBusy(false);
  };
  return (
    <form className="ma-card ma-narrow" onSubmit={submit}>
      <div className="ma-card-head"><h3>Change password</h3></div>
      <label className="ma-label" htmlFor="pw-current">Current password</label>
      <input id="pw-current" type="password" autoComplete="current-password" value={f.currentPassword} onChange={(e) => set("currentPassword", e.target.value)} required />
      <label className="ma-label" htmlFor="pw-new">New password</label>
      <input id="pw-new" type="password" autoComplete="new-password" value={f.newPassword} onChange={(e) => set("newPassword", e.target.value)} minLength={8} required />
      <label className="ma-label" htmlFor="pw-again">New password again</label>
      <input id="pw-again" type="password" autoComplete="new-password" value={f.again} onChange={(e) => set("again", e.target.value)} minLength={8} required />
      <p className="sh-note">At least 8 characters, with a letter and a number.</p>
      {msg.text && <div className={msg.type === "ok" ? "ma-ok" : "sh-error"} role={msg.type === "ok" ? "status" : "alert"}>{msg.text}</div>}
      <button type="submit" className="sh-btn gold" disabled={busy}>{busy ? "Saving..." : "Change password"}</button>
    </form>
  );
}

function Profile({ user, token }) {
  const rows = [["Name", user.name], ["Email", user.email || "Not added"], ["Phone", user.phone || "Not added"]];
  return (
    <>
      <section className="ma-card ma-narrow">
        {rows.map(([k, v]) => (
          <div className="ma-field" key={k}><span>{k}</span><strong>{v}</strong></div>
        ))}
      </section>
      <ChangePassword token={token} />
    </>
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
          <p className="sh-note">{kind === "BOOKING" ? "Booked" : "Registered"} on {when(b.createdAt)}
          {hasTicket(b) && <Link className="ma-ticket-link" to={`/account/ticket/${b.id}`}>Download ticket</Link>}
        </p>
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
  const menuItems = useAccountMenu();

  if (loading) return <div className="ev-page sh-page"><PageHeader /><main className="sh-main"><p className="sh-note">Loading...</p></main></div>;
  if (!user) return <Navigate to="/login" replace />;

  const TABS = ["", "profile", "bookings", "registrations", "orders"];
  if (!TABS.includes(tab || "")) return <Navigate to="/account" replace />;
  const titles = { "": "My Dashboard", profile: "My Profile", bookings: "My Event Bookings", registrations: "My Event Registrations", orders: "My Orders / Products" };

  let body;
  if (!tab) body = <Dashboard user={user} data={data} />;
  else if (tab === "profile") body = <Profile user={user} token={token} />;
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
            {menuItems.filter((i) => safeHref(i.url) && canSee(i, user)).map((i) => {
              const Icon = (ACCOUNT_ICONS[i.icon] || ACCOUNT_ICONS.link)[1];
              if (/^https?:\/\//i.test(i.url)) return <a key={i.id} href={i.url} target="_blank" rel="noopener noreferrer"><Icon size={18} /> {i.label}</a>;
              return (
                <NavLink key={i.id} end to={i.url} className={({ isActive }) => (isActive ? "on" : undefined)} {...(i.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  <Icon size={18} /> {i.label}
                </NavLink>
              );
            })}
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

/* ---------- Ticket (opens from "Download ticket") ---------- */
function drawTicket(b, siteName) {
  const W = 1000, H = 440;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d");
  const teal = "#064b4b", gold = "#c9aa65", cream = "#fffaf0";
  x.fillStyle = cream; x.fillRect(0, 0, W, H);
  x.fillStyle = teal; x.fillRect(0, 0, 250, H);
  x.fillStyle = gold; x.fillRect(250, 0, 6, H);
  x.fillStyle = "#fdebc2"; x.textAlign = "center";
  x.font = "bold 26px Georgia, serif"; x.fillText(siteName, 125, 70, 220);
  x.font = "16px Arial, sans-serif"; x.fillText("EVENT TICKET", 125, 100);
  x.fillStyle = gold; x.font = "bold 54px Georgia, serif"; x.fillText(String(b.seats), 125, 215);
  x.fillStyle = "#fdebc2"; x.font = "18px Arial, sans-serif"; x.fillText(b.seats === 1 ? "person" : "persons", 125, 245);
  x.font = "14px Arial, sans-serif"; x.fillText("Ticket number", 125, 340); x.font = "bold 18px Arial, sans-serif"; x.fillText(ticketNo(b), 125, 366);
  x.textAlign = "left"; x.fillStyle = teal;
  const words = String(b.event?.title || "Event").split(" "); let line = ""; let y = 85;
  x.font = "bold 36px Georgia, serif";
  for (const w of words) { const t = line ? `${line} ${w}` : w; if (x.measureText(t).width > 650 && line) { x.fillText(line, 300, y); y += 44; line = w; } else line = t; }
  x.fillText(line, 300, y);
  x.fillStyle = "#6b6455"; x.font = "20px Arial, sans-serif";
  y += 50; x.fillText(`Date: ${b.event?.dateLabel || "-"}`, 300, y);
  y += 34; x.fillText(`Place: ${b.event?.location || "-"}`, 300, y, 650);
  y += 34; x.fillText(`Name: ${b.name || "-"}`, 300, y, 650);
  y += 34; x.fillText(b.paymentStatus === "PAID" ? `Paid: ${rupees(b.amount)}` : "Confirmed", 300, y);
  x.fillStyle = "#8a7a52"; x.font = "14px Arial, sans-serif";
  x.fillText("Show this ticket at the entrance. One ticket, valid for the persons shown.", 300, H - 28);
  return c;
}

export function TicketPage() {
  const { id } = useParams();
  const { user, token, loading } = useAuth();
  const [b, setB] = React.useState(undefined);
  const [error, setError] = React.useState("");
  const site = "Classical Dance Platform";
  React.useEffect(() => {
    if (!token) return;
    api("/content/account/bookings", { token }).then((d) => setB(d.bookings.find((x) => String(x.id) === String(id)) || null)).catch((e) => setError(e.message));
  }, [token, id]);

  if (loading) return <div className="ev-page sh-page"><PageHeader /><main className="sh-main"><p className="sh-note">Loading...</p></main></div>;
  if (!user) return <Navigate to="/login" replace />;

  const download = () => {
    drawTicket(b, site).toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `ticket-${ticketNo(b)}.png`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, "image/png");
  };

  return (
    <div className="ev-page sh-page">
      <PageHeader />
      <main className="sh-main">
        <Link to="/account/bookings" className="sh-back ma-noprint">Back to My Event Bookings</Link>
        {error && <div className="sh-error" role="alert">{error}</div>}
        {b === undefined && !error && <p className="sh-note">Loading...</p>}
        {b === null && <div className="sh-error" role="alert">This ticket was not found in your account.</div>}
        {b && !hasTicket(b) && <div className="sh-error" role="alert">A ticket is ready once your booking is paid or confirmed.</div>}
        {b && hasTicket(b) && (
          <>
            <div className="ma-ticket" id="ma-ticket">
              <div className="ma-ticket-side">
                <strong>{site}</strong>
                <span>Event ticket</span>
                <b>{b.seats}</b>
                <span>{b.seats === 1 ? "person" : "persons"}</span>
                <small>Ticket number</small>
                <em>{ticketNo(b)}</em>
              </div>
              <div className="ma-ticket-main">
                <h2>{b.event?.title || "Event"}</h2>
                <p><span>Date</span>{b.event?.dateLabel || "-"}</p>
                <p><span>Place</span>{b.event?.location || "-"}</p>
                <p><span>Name</span>{b.name || "-"}</p>
                <p><span>Payment</span>{b.paymentStatus === "PAID" ? `Paid ${rupees(b.amount)}${b.paidAt ? ` on ${when(b.paidAt)}` : ""}` : "Confirmed"}</p>
                <small>Show this ticket at the entrance. One ticket, valid for the persons shown.</small>
              </div>
            </div>
            <div className="ma-ticket-actions ma-noprint">
              <button type="button" className="sh-btn gold" onClick={download}>Download ticket (picture)</button>
              <button type="button" className="sh-btn" onClick={() => window.print()}>Print or save as PDF</button>
            </div>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
