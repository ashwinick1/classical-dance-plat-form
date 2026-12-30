import React from "react";
import { AccountMenuManager, AccountMenuForm } from "./AccountMenuAdmin";
import { AdminOrders } from "./Shop";
import { BUILTIN_SECTIONS, SECTION_TYPES } from "./HomeLayout";
import { put as blobPut } from "@vercel/blob/client";
import { Link, NavLink, Outlet, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { api, ApiError } from "./api";
import { useAuth } from "./AuthContext";
import { THEME_COLORS, THEME_KEYS, THEME_NUMBERS, THEME_CHOICES, THEME_PRESETS, PRESET_KEYS, ensureFonts, HEX, contrastRatio, useSiteTheme } from "./SiteTheme";
import { DEFAULT_MENU_TREE, PAGE_LINKS, SHOW_FOR } from "./SiteMenu";
import "./AdminApp.css";
import "./AdminTheme.css";

/* ------------------------------------------------------------------
   What the admin can manage. To add a new field or a new section,
   add it here (and in the backend content.config.ts).
------------------------------------------------------------------- */

// Keep in sync with ICONS in App.jsx
const ICON_NAMES = [
  "CalendarDays", "Trophy", "GraduationCap", "UsersRound", "BookOpen", "Handshake", "Layers", "Music",
  "Star", "Heart", "Globe", "Award", "Ticket", "Video", "Mic", "Sparkles", "Palette", "ShoppingBag",
  "Users", "MapPin", "Image",
];

const ORDER = { name: "sortOrder", label: "Order", type: "number", hint: "Smaller number shows first", default: 1 };
const ACTIVE = { name: "isActive", label: "Show on website", type: "checkbox", default: true };

const SECTIONS = [
  {
    path: "banners", label: "Home banner", resource: "banners", single: "banner",
    help: "Large picture at the top of the home page. Add more than one and they change automatically every 5 seconds.",
    imageField: "imageUrl", titleField: "title",
    fields: [
      { name: "imageUrl", label: "Banner image", type: "image", required: true, hint: "Wide picture, about 1920 x 700 px" },
      { name: "title", label: "Title (for your reference)", type: "text" },
      { name: "heading", label: "Heading on the banner (optional)", type: "text" },
      { name: "text", label: "Text on the banner (optional)", type: "textarea" },
      { name: "buttonText", label: "Button text (optional)", type: "text", hint: "The button shows only when it has text and a link" },
      { name: "buttonUrl", label: "Button link", type: "text", hint: "e.g. /events or https://..." },
      { name: "textAlign", label: "Text position", type: "select", default: "left", options: [{ value: "left", label: "Left" }, { value: "center", label: "Centre" }, { value: "right", label: "Right" }] },
      { name: "headingSize", label: "Heading size (px)", type: "number", empty: true, hint: "For example 48. Leave empty for the normal size." },
      { name: "textSize", label: "Text size (px)", type: "number", empty: true, hint: "For example 20. Leave empty for the normal size." },
      { name: "textColor", label: "Text colour", type: "color", hint: "Pick any colour. Default = white." },
      ORDER, ACTIVE,
    ],
  },
  {
    path: "quick-links", label: "Quick links", resource: "items", section: "QUICK_LINK", single: "quick link",
    help: "The row of five icons under the banner.",
    titleField: "title", subField: "description",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Short text", type: "textarea", hint: "Press Enter for a new line" },
      { name: "icon", label: "Icon", type: "icon" },
      { name: "linkUrl", label: "Link (optional)", type: "text", hint: "e.g. /events" },
      ORDER, ACTIVE,
    ],
  },
  {
    path: "dance-forms", label: "Dance forms", resource: "items", section: "DANCE_FORM", single: "dance form",
    help: "The dance picture cards on the home page. Clicking opens /dance-forms/<name> unless you set a link.",
    imageField: "imageUrl", titleField: "title",
    fields: [
      { name: "title", label: "Dance name", type: "text", required: true },
      { name: "imageUrl", label: "Picture", type: "image", required: true, hint: "Square or portrait picture" },
      { name: "linkUrl", label: "Link (optional)", type: "text" },
      ORDER, ACTIVE,
    ],
  },
  {
    path: "community", label: "Community points", resource: "items", section: "COMMUNITY", single: "community point",
    help: "The four icons in the 'Unified Platform' section.",
    titleField: "title", subField: "description",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Short text", type: "textarea", hint: "Press Enter for a new line" },
      { name: "icon", label: "Icon", type: "icon" },
      { name: "linkUrl", label: "Link (optional)", type: "text" },
      ORDER, ACTIVE,
    ],
  },
  {
    path: "learn", label: "Learn & Explore", resource: "items", section: "LEARN", single: "card",
    help: "The picture cards at the bottom of the home page.",
    imageField: "imageUrl", titleField: "title", subField: "description",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Short text", type: "textarea" },
      { name: "imageUrl", label: "Picture", type: "image" },
      { name: "linkUrl", label: "Link (optional)", type: "text" },
      ORDER, ACTIVE,
    ],
  },
];

const DANCES = ["All Dance Forms", "Bharatanatyam", "Kathak", "Kuchipudi", "Odissi", "Kathakali", "Mohiniyattam", "Manipuri", "Sattriya"];

// Keep in sync with EVENT_ICONS in EventsPage.jsx
const EVENT_ICONS = ["Landmark", "Trophy", "Theater", "UsersRound", "MonitorPlay", "Flower2", "CalendarDays", "Music", "Star", "Heart", "Award", "Ticket", "Mic", "Video", "Sparkles", "Globe", "BookOpen", "GraduationCap", "Palette"];

const BOOKING_MODES = [
  { value: "", label: "Automatic (follows the category)" },
  { value: "TICKETS", label: "Book Tickets (with ticket count)" },
  { value: "REGISTER", label: "Register Now" },
];

// The events list. Adding / editing an event opens its own page (EventEditor), not a pop-up.
const EVENT_CONFIG = {
  path: "events", label: "Events management", resource: "events", single: "event", page: true,
  help: "Everything on the Events page comes from here. Upcoming / ongoing / past is worked out from the dates.",
  imageField: "imageUrl", titleField: "title", subFn: (r) => [r.category, r.dateLabel, r.location, r.isFree ? "Free" : r.price != null ? `₹ ${Number(r.price).toLocaleString("en-IN")}` : ""].filter(Boolean).join(" · "),
  fields: [],
};

const EVENT_CATEGORY_CONFIG = {
  path: "event-categories", label: "Event categories", resource: "eventCategories", single: "category",
  help: "The tabs on the Events page (Festivals, Workshops...) and the choices when adding an event. Renaming a category renames it on its events too.",
  titleField: "name", subFn: (r) => `Tab: ${r.label || r.name} · ${r.defaultBooking === "TICKETS" ? "Book Tickets" : "Register Now"}`,
  fields: [
    { name: "name", label: "Category name", type: "text", required: true, hint: "e.g. Festival. Shown on each event card, in the filter and when adding an event" },
    { name: "label", label: "Name on the tab (optional)", type: "text", hint: "The button in the bar on the Events page, e.g. Festivals. Leave empty to use the category name" },
    { name: "icon", label: "Icon", type: "icon", icons: EVENT_ICONS },
    { name: "defaultBooking", label: "Button for its events", type: "select", default: "TICKETS", options: [{ value: "TICKETS", label: "Book Tickets (with ticket count)" }, { value: "REGISTER", label: "Register Now" }], hint: "Each event can still override this" },
    ORDER, ACTIVE,
  ],
};

const VIDEO_CONFIG = {
  path: "videos", label: "Videos", resource: "videos", single: "video",
  help: "The Video gallery page (/videos). Paste a YouTube or Vimeo link, or a direct link to a video file (.mp4). Upload long videos to YouTube first, then paste the link here.",
  imageField: "thumbnailUrl", titleField: "title", subFn: (r) => [r.status === "PENDING" && !r.isActive ? "NEW SUBMISSION - tick Show on website to approve" : "", r.submittedBy ? `from ${r.submittedBy} (${r.submittedEmail || ""})` : "", r.category, r.videoUrl].filter(Boolean).join(" · "),
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "videoUrl", label: "Video", type: "video", required: true, hint: "Upload a video file (MP4, up to 200 MB) or paste a YouTube / Vimeo link" },
    { name: "description", label: "Short text", type: "textarea" },
    { name: "category", label: "Category (optional)", type: "text", hint: "e.g. Bharatanatyam. Videos with the same category get a filter button" },
    { name: "thumbnailUrl", label: "Cover picture (optional)", type: "image", hint: "YouTube videos use their own cover if you leave this empty" },
    ORDER, ACTIVE,
  ],
};

const ARTICLE_CONFIG = {
  path: "articles", label: "Articles", resource: "articles", single: "article",
  help: "Articles & Insights (/articles). Articles sent by visitors arrive hidden: open them, check, and tick Show on website to approve.",
  imageField: "imageUrl", titleField: "title",
  subFn: (r) => [r.status === "PENDING" && !r.isActive ? "NEW SUBMISSION - tick Show on website to approve" : "", r.submittedBy ? `from ${r.submittedBy} (${r.submittedEmail || ""})` : "", r.category].filter(Boolean).join(" · "),
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "summary", label: "Short summary", type: "textarea", hint: "Shown on the article card" },
    { name: "body", label: "Article", type: "textarea", rows: 14, required: true, hint: "Leave an empty line between paragraphs" },
    { name: "imageUrl", label: "Cover picture", type: "image" },
    { name: "author", label: "Author", type: "text" },
    { name: "category", label: "Category (optional)", type: "text", hint: "Articles with the same category get a filter button" },
    ORDER, ACTIVE,
  ],
};

const PHOTO_CONFIG = {
  path: "photos", label: "Photos", resource: "photos", single: "photo",
  help: "The Photo Gallery (/gallery). Photos sent by visitors arrive hidden: check them and tick Show on website to approve.",
  imageField: "imageUrl", titleField: "title",
  subFn: (r) => [r.status === "PENDING" && !r.isActive ? "NEW SUBMISSION - tick Show on website to approve" : "", r.submittedBy ? `from ${r.submittedBy} (${r.submittedEmail || ""})` : "", r.category, r.caption].filter(Boolean).join(" · "),
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "imageUrl", label: "Photo", type: "image", required: true },
    { name: "caption", label: "Caption", type: "text" },
    { name: "category", label: "Category (optional)", type: "text", hint: "Photos with the same category get a filter button" },
    ORDER, ACTIVE,
  ],
};

const ARTIST_CATEGORIES = ["Dancer", "Guru & Teacher", "Choreographer", "Musician & Vocalist", "Nattuvangam Artist", "Accompanist", "Judge & Evaluator", "Emerging Artist"];
const ARTIST_DANCES = ["All Dance Forms", "Bharatanatyam", "Kathak", "Kuchipudi", "Odissi", "Kathakali", "Mohiniyattam", "Manipuri", "Sattriya"];

const ARTIST_CONFIG = {
  path: "artists", label: "Artists", resource: "artists", single: "artist",
  help: "The artists on the Artists page. Tick 'Featured' to show an artist in the Featured Artists row.",
  imageField: "imageUrl", titleField: "name",
  subFn: (r) => [r.role, r.place, r.isFeatured ? "Featured" : ""].filter(Boolean).join(" · "),
  fields: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "role", label: "Title shown on the card", type: "text", required: true, hint: "e.g. Bharatanatyam Dancer. Use ' & ' to split into two lines on Featured cards" },
    { name: "category", label: "Artist category", type: "select", options: ARTIST_CATEGORIES, default: "Dancer", required: true },
    { name: "dance", label: "Dance form", type: "select", options: ARTIST_DANCES, default: "All Dance Forms", required: true },
    { name: "place", label: "City and state", type: "text", hint: "e.g. Chennai, Tamil Nadu" },
    { name: "region", label: "State (for the Location filter)", type: "text", hint: "e.g. Tamil Nadu" },
    { name: "years", label: "Years of experience", type: "number", empty: true },
    { name: "imageUrl", label: "Picture", type: "image" },
    { name: "isFeatured", label: "Featured", type: "checkbox", hint: "Show in the Featured Artists row" },
    ORDER, ACTIVE,
  ],
};

const VENDOR_ICONS = ["Shirt", "Gem", "Bell", "Video", "Palette", "Music", "Mic", "Sparkles", "ShoppingBag", "Star", "Heart", "Award", "Users", "MapPin", "Globe"];

const MARKET_CONFIGS = [
  {
    path: "market-categories", label: "Marketplace categories", resource: "marketCategories", single: "category",
    help: "The 'Browse by Category' cards on the Marketplace page.",
    imageField: "imageUrl", titleField: "title", subField: "text",
    fields: [
      { name: "title", label: "Category name", type: "text", required: true },
      { name: "text", label: "Short text", type: "textarea" },
      { name: "imageUrl", label: "Picture", type: "image" },
            { name: "showOnHome", label: "Show on the home page", type: "checkbox", hint: "Tick the categories you want on the home page. If none are ticked, the first few are shown." },
      ORDER, ACTIVE,
    ],
  },
  {
    path: "market-products", label: "Marketplace products", resource: "marketProducts", single: "product",
    help: "Products shown on the Marketplace page. Choose a category so visitors can filter them.",
    imageField: "imageUrl", titleField: "name",
    selects: { categoryId: { resource: "marketCategories", label: "title" } },
    subFn: (r, opts) => {
      const cat = (opts.categoryId || []).find((o) => o.value === r.categoryId);
      const price = r.price != null ? `₹ ${Number(r.price).toLocaleString("en-IN")}` : "";
      return [price, cat ? cat.label : "No category"].filter(Boolean).join(" · ");
    },
    fields: [
      { name: "name", label: "Product name", type: "text", required: true },
      { name: "categoryId", label: "Category", type: "select" },
      { name: "tag", label: "Label on the card", type: "text", hint: "e.g. Costume, Jewellery, Accessory" },
      { name: "price", label: "Price (₹)", type: "number", hint: "Numbers only, e.g. 8500. Leave empty to hide the price", empty: true },
      { name: "imageUrl", label: "Picture", type: "image" },
      { name: "description", label: "Description (optional)", type: "textarea" },
      { name: "showOnHome", label: "Show on the home page", type: "checkbox", hint: "Featured products row on the home page. If none are ticked, the first few are shown." },
      ORDER, ACTIVE,
    ],
  },
  {
    path: "market-vendors", label: "Marketplace vendors", resource: "marketVendors", single: "vendor",
    help: "The 'Featured Vendors' cards on the Marketplace page.",
    titleField: "name", subField: "type",
    fields: [
      { name: "name", label: "Vendor name", type: "text", required: true },
      { name: "type", label: "What they sell", type: "text", required: true, hint: "e.g. Costumes & Rentals" },
      { name: "icon", label: "Icon", type: "icon", icons: VENDOR_ICONS },
      { name: "rating", label: "Rating (0 to 5)", type: "number", step: "0.1", empty: true },
      { name: "reviews", label: "Number of reviews", type: "number", empty: true },
      { name: "showOnHome", label: "Show on the home page", type: "checkbox", hint: "Vendors row on the home page. If none are ticked, the first few are shown." },
      ORDER, ACTIVE,
    ],
  },
];

/* ------------------------------------------------------------------ */

function useCall() {
  const { token, logout } = useAuth();
  return React.useCallback(
    async (path, opts = {}) => {
      try {
        return await api(path, { ...opts, token });
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) logout(); // session expired
        throw e;
      }
    },
    [token, logout]
  );
}

/* ---------------- login ---------------- */

function AdminLogin() {
  const { user, login, logout } = useAuth();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await api("/auth/login", { method: "POST", body: { email, password } });
      if (res.user.role !== "ADMIN") {
        setError("This account is not an administrator.");
      } else {
        login(res.accessToken, res.user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ad-login-page">
      <form className="ad-login" onSubmit={submit}>
        <div className="ad-logo">LOGO<br />PLACEHOLDER</div>
        <h1>Admin sign in</h1>
        <p>Manage the website content.</p>

        {user && user.role !== "ADMIN" && (
          <div className="ad-alert">
            You are signed in as {user.name}, who is not an administrator.{" "}
            <button type="button" className="ad-link" onClick={logout}>Log out</button>
          </div>
        )}
        {error && <div className="ad-alert" role="alert">{error}</div>}

        <label>Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
        </label>
        <label>Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        <button className="ad-btn gold" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
        <Link to="/" className="ad-back">← Back to website</Link>
      </form>
    </div>
  );
}

/* ---------------- layout ---------------- */

function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = React.useState(false);
  return (
    <div className="ad-shell">
      <aside className={`ad-side ${open ? "open" : ""}`}>
        <div className="ad-logo small">LOGO<br />PLACEHOLDER</div>
        <nav onClick={() => setOpen(false)}>
          <NavLink to="/admin" end>Dashboard</NavLink>
          <NavLink to="/admin/website-settings">Website settings</NavLink>
          <NavLink to="/admin/menu">Menu</NavLink>
          <NavLink to="/admin/account-menu">Account menu</NavLink>
          <span className="ad-group">Home page</span>
          <NavLink to="/admin/home-layout">Home layout</NavLink>
          {SECTIONS.map((s) => (
            <NavLink key={s.path} to={`/admin/${s.path}`}>{s.label}</NavLink>
          ))}
          <NavLink to="/admin/videos" end>Videos (gallery)</NavLink>
          <NavLink to="/admin/articles" end>Articles</NavLink>
          <NavLink to="/admin/photos" end>Photos (gallery)</NavLink>
          <NavLink to="/admin/orders" end>Orders (shop)</NavLink>
          <NavLink to="/admin/headings">Section headings</NavLink>
          <span className="ad-group">Events</span>
          <NavLink to="/admin/events" end>Events management</NavLink>
          <NavLink to="/admin/events/new">Add event</NavLink>
          <NavLink to="/admin/event-categories">Event categories</NavLink>
          <NavLink to="/admin/event-bookings">Bookings</NavLink>
          <NavLink to="/admin/event-requests">Event requests</NavLink>
          <span className="ad-group">Artists</span>
          <NavLink to="/admin/artists" end>Artists</NavLink>
          <NavLink to="/admin/artist-requests">Artist requests</NavLink>
          <span className="ad-group">Marketplace</span>
          <NavLink to="/admin/vendor-accounts">Vendor accounts</NavLink>
          {MARKET_CONFIGS.map((m) => (
            <NavLink key={m.path} to={`/admin/${m.path}`}>{m.label.replace("Marketplace ", "").replace(/^./, (c) => c.toUpperCase())}</NavLink>
          ))}
          <span className="ad-group">Settings</span>
          <NavLink to="/admin/email-management">Email Management</NavLink>
        </nav>
      </aside>

      <div className="ad-main">
        <header className="ad-top">
          <button type="button" className="ad-menu" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
          <strong>Admin panel</strong>
          <span className="ad-spacer" />
          <Link to="/" target="_blank" className="ad-link">View website ↗</Link>
          <span className="ad-user">{user?.name || user?.email || "Administrator"}</span>
          <button type="button" className="ad-btn small" onClick={logout}>Log out</button>
        </header>
        <main className="ad-content"><Outlet /></main>
      </div>
    </div>
  );
}

/* ---------------- vendor accounts ---------------- */

function VendorAccounts() {
  const call = useCall();
  const [rows, setRows] = React.useState(null);
  const [error, setError] = React.useState("");
  const [info, setInfo] = React.useState("");

  const load = React.useCallback(() => {
    setError("");
    return call("/admin/vendor-accounts").then((d) => setRows(d.items)).catch((e) => setError(e.message));
  }, [call]);
  React.useEffect(() => { load(); }, [load]);

  const setApproved = async (row, approved) => {
    setInfo("");
    try {
      await call(`/admin/vendor-accounts/${row.id}`, { method: "PUT", body: { approved } });
      setInfo(approved ? `${row.name} is approved. Their shop and products are now on the Marketplace.` : `${row.name} is switched off. Their shop and products are hidden.`);
      await load();
    } catch (e) { setError(e.message); }
  };

  return (
    <>
      <h1 className="ad-h1">Vendor accounts</h1>
      <p className="ad-sub">People who registered to sell on the Marketplace. Approving an account shows their shop and all their products on the website. New products from an approved vendor go live at once.</p>
      {error && <div className="ad-alert">{error}</div>}
      {info && <div className="ad-ok">{info}</div>}
      {rows === null && !error && <p className="ad-sub">Loading...</p>}
      {rows && rows.length === 0 && <div className="ad-empty">No vendors have registered yet.</div>}
      {rows && rows.length > 0 && (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr><th>Registered</th><th>Vendor</th><th>Shop</th><th>Products</th><th>Status</th><th /></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{fmtDateTime(r.createdAt)}</td>
                  <td>
                    <strong>{r.name}</strong>
                    {r.orgName && <div className="ad-subtext">{r.orgName}</div>}
                    <div className="ad-subtext">{r.email}</div>
                    {r.phone && <div className="ad-subtext">{r.phone}</div>}
                  </td>
                  <td>{r.shopName || <span className="ad-subtext">Not set up yet</span>}</td>
                  <td>{r.products}</td>
                  <td><strong>{r.isApproved ? "Approved" : "Waiting for approval"}</strong></td>
                  <td className="ad-row-actions">
                    {r.isApproved ? (
                      <button type="button" className="ad-btn small danger" onClick={() => window.confirm(`Switch off ${r.name}? Their shop and products will be hidden.`) && setApproved(r, false)}>Switch off</button>
                    ) : (
                      <button type="button" className="ad-btn small" onClick={() => setApproved(r, true)}>Approve</button>
                    )}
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

/* ---------------- artist requests ---------------- */

function ArtistRequests() {
  const call = useCall();
  const [rows, setRows] = React.useState(null);
  const [error, setError] = React.useState("");
  const [info, setInfo] = React.useState("");

  const load = React.useCallback(() => {
    setError("");
    return call("/admin/content/artistRequests").then((d) => setRows(d.items)).catch((e) => setError(e.message));
  }, [call]);
  React.useEffect(() => { load(); }, [load]);

  const approve = async (r) => {
    setInfo("");
    try {
      await call(`/admin/artist-requests/${r.id}/approve`, { method: "POST" });
      setInfo(`${r.name} was added to Artists as a hidden profile. Open Artists, check it and tick "Show on website".`);
      await load();
    } catch (e) { setError(e.message); }
  };
  const reject = async (r) => {
    try { await call(`/admin/content/artistRequests/${r.id}`, { method: "PUT", body: { status: "REJECTED" } }); await load(); }
    catch (e) { setError(e.message); }
  };
  const remove = async (r) => {
    if (!window.confirm("Delete this request? This cannot be undone.")) return;
    try { await call(`/admin/content/artistRequests/${r.id}`, { method: "DELETE" }); await load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <>
      <h1 className="ad-h1">Artist requests</h1>
      <p className="ad-sub">Profiles sent from the "Join as an Artist" form. Use "Add to Artists" to make a hidden profile, then check it and switch it on in Artists.</p>
      {error && <div className="ad-alert">{error}</div>}
      {info && <div className="ad-ok">{info}</div>}
      {rows === null && !error && <p className="ad-sub">Loading...</p>}
      {rows && rows.length === 0 && <div className="ad-empty">Nothing here yet.</div>}
      {rows && rows.length > 0 && (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr><th>Received</th><th>Artist</th><th>Details</th><th>Status</th><th /></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{fmtDateTime(r.createdAt)}</td>
                  <td>
                    {r.imageUrl && <img className="ad-thumb" src={r.imageUrl} alt="" style={{ float: "right", marginLeft: 10 }} />}
                    <strong>{r.name}</strong>
                    <div className="ad-subtext">{r.email}</div>
                    <div className="ad-subtext">{r.phone}</div>
                  </td>
                  <td>
                    <div>{r.category}{r.dance ? ` · ${r.dance}` : ""}</div>
                    <div className="ad-subtext">{r.place} · {r.years} years</div>
                    {r.link && <div className="ad-subtext"><a href={r.link} target="_blank" rel="noreferrer">{r.link}</a></div>}
                    {r.about && <div className="ad-subtext">{r.about}</div>}
                  </td>
                  <td><strong>{r.status === "APPROVED" ? "Added" : r.status === "REJECTED" ? "Rejected" : "New"}</strong></td>
                  <td className="ad-row-actions">
                    {r.status === "NEW" && <button type="button" className="ad-btn small" onClick={() => approve(r)}>Add to Artists</button>}
                    {r.status === "NEW" && <button type="button" className="ad-btn small" onClick={() => reject(r)}>Reject</button>}
                    <button type="button" className="ad-btn small danger" onClick={() => remove(r)}>Delete</button>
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

/* ---------------- website menu ---------------- */

const bySort = (a, b) => (a.sortOrder - b.sortOrder) || (a.id - b.id);
const showForLabel = (v) => (SHOW_FOR.find(([k]) => k === v) || [v, v])[1];

function MenuManager() {
  const call = useCall();
  const [rows, setRows] = React.useState(null);
  const [error, setError] = React.useState("");
  const [info, setInfo] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const load = React.useCallback(() => {
    return call("/admin/content/menuItems").then((d) => setRows(d.items)).catch((e) => setError(e.message));
  }, [call]);
  React.useEffect(() => { load(); }, [load]);

  const run = async (fn) => {
    setBusy(true); setError(""); setInfo("");
    try { await fn(); await load(); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  const siblings = (row) => rows.filter((r) => (r.parentId || null) === (row.parentId || null)).sort(bySort);

  const move = (row, dir) => run(async () => {
    const list = siblings(row);
    const i = list.findIndex((r) => r.id === row.id);
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    for (let k = 0; k < list.length; k++) {
      if (list[k].sortOrder !== k + 1) await call(`/admin/content/menuItems/${list[k].id}`, { method: "PUT", body: { sortOrder: k + 1 } });
    }
  });

  const toggle = (row) => run(() => call(`/admin/content/menuItems/${row.id}`, { method: "PUT", body: { isActive: !row.isActive } }));

  const remove = (row) => {
    const kids = rows.filter((r) => r.parentId === row.id);
    const msg = kids.length ? `Delete "${row.label}" and its ${kids.length} dropdown links? This cannot be undone.` : `Delete "${row.label}"? This cannot be undone.`;
    if (!window.confirm(msg)) return;
    run(async () => {
      for (const k of kids) await call(`/admin/content/menuItems/${k.id}`, { method: "DELETE" });
      await call(`/admin/content/menuItems/${row.id}`, { method: "DELETE" });
    });
  };

  const loadDefaults = () => run(async () => {
    let order = 0;
    for (const t of DEFAULT_MENU_TREE) {
      const res = await call("/admin/content/menuItems", { method: "POST", body: { label: t.label, url: t.url, showFor: t.showFor, parentId: null, newTab: false, isActive: true, sortOrder: ++order } });
      let k = 0;
      for (const c of t.children || []) {
        await call("/admin/content/menuItems", { method: "POST", body: { label: c.label, url: c.url, showFor: c.showFor, parentId: res.item.id, newTab: false, isActive: true, sortOrder: ++k } });
      }
    }
    setInfo("The default menu is loaded. Edit it below.");
  });

  const Row = ({ row, level }) => {
    const list = siblings(row);
    const i = list.findIndex((r) => r.id === row.id);
    return (
      <tr className={row.isActive ? "" : "ad-muted"}>
        <td style={{ paddingLeft: 12 + level * 28 }}>
          <strong>{level ? "↳ " : ""}{row.label}</strong>
          <div className="ad-subtext">{row.url}{row.newTab ? " · opens in a new tab" : ""}</div>
        </td>
        <td>{showForLabel(row.showFor)}</td>
        <td><strong>{row.isActive ? "Showing" : "Hidden"}</strong></td>
        <td className="ad-row-actions">
          <button type="button" className="ad-btn small" disabled={busy || i === 0} onClick={() => move(row, -1)} aria-label={`Move ${row.label} up`}>↑</button>
          <button type="button" className="ad-btn small" disabled={busy || i === list.length - 1} onClick={() => move(row, 1)} aria-label={`Move ${row.label} down`}>↓</button>
          <Link className="ad-btn small" to={`/admin/menu/${row.id}`}>Edit</Link>
          {!level && <Link className="ad-btn small" to={`/admin/menu/new/${row.id}`}>Add dropdown link</Link>}
          <button type="button" className="ad-btn small" disabled={busy} onClick={() => toggle(row)}>{row.isActive ? "Hide" : "Show"}</button>
          <button type="button" className="ad-btn small danger" disabled={busy} onClick={() => remove(row)}>Delete</button>
        </td>
      </tr>
    );
  };

  const tops = rows ? rows.filter((r) => !r.parentId).sort(bySort) : [];

  return (
    <>
      <div className="ad-head">
        <div>
          <h1 className="ad-h1">Menu</h1>
          <p className="ad-sub">The links in the website header. Add a dropdown link to a main link to make a dropdown. Changes appear on the website as soon as you save.</p>
        </div>
        <Link className="ad-btn gold" to="/admin/menu/new">+ Add link</Link>
      </div>
      {error && <div className="ad-alert" role="alert">{error}</div>}
      {info && <div className="ad-ok">{info}</div>}
      {rows === null && !error && <p className="ad-sub">Loading...</p>}
      {rows && rows.length === 0 && (
        <div className="ad-empty">
          <p>No menu saved yet, so the website shows its built-in menu.</p>
          <button type="button" className="ad-btn gold" disabled={busy} onClick={loadDefaults}>{busy ? "Loading..." : "Load the default menu to edit it"}</button>
        </div>
      )}
      {rows && rows.length > 0 && (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th>Link</th><th>Shown to</th><th>Status</th><th /></tr></thead>
            <tbody>
              {tops.map((t) => (
                <React.Fragment key={t.id}>
                  <Row row={t} level={0} />
                  {rows.filter((r) => r.parentId === t.id).sort(bySort).map((c) => <Row key={c.id} row={c} level={1} />)}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function MenuItemForm() {
  const call = useCall();
  const navigate = useNavigate();
  const { id, parentId } = useParams();
  const isNew = !id;
  const [rows, setRows] = React.useState(null);
  const [form, setForm] = React.useState(null);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    call("/admin/content/menuItems")
      .then((d) => {
        if (!alive) return;
        setRows(d.items);
        if (isNew) {
          setForm({ label: "", url: "", parentId: parentId ? String(parentId) : "", showFor: "all", newTab: false, isActive: true });
        } else {
          const r = d.items.find((x) => String(x.id) === String(id));
          if (!r) { setError("Menu link not found."); return; }
          setForm({ label: r.label, url: r.url, parentId: r.parentId ? String(r.parentId) : "", showFor: r.showFor, newTab: !!r.newTab, isActive: r.isActive !== false });
        }
      })
      .catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [call, id, isNew, parentId]);

  if (!form) {
    return (
      <>
        <h1 className="ad-h1">{isNew ? "Add menu link" : "Edit menu link"}</h1>
        {error ? <div className="ad-alert">{error}</div> : <p className="ad-sub">Loading...</p>}
        <Link className="ad-btn" to="/admin/menu">Back to menu</Link>
      </>
    );
  }

  const hasKids = !isNew && rows.some((r) => r.parentId === Number(id));
  const parents = rows.filter((r) => !r.parentId && String(r.id) !== String(id)).sort(bySort);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const quick = PAGE_LINKS.find(([u]) => u === form.url) ? form.url : "";

  const save = async (e) => {
    e.preventDefault();
    setError("");
    const label = form.label.trim();
    const url = form.url.trim();
    if (label.length < 1 || label.length > 60) { setError("Enter the link name (up to 60 characters)."); return; }
    if (!((url.startsWith("/") && !url.startsWith("//")) || /^https?:\/\/\S+$/i.test(url))) { setError("The address must start with / (a page on this website) or https://"); return; }
    setBusy(true);
    try {
      const siblingsOf = rows.filter((r) => (r.parentId ? String(r.parentId) : "") === form.parentId);
      const body = { label, url, parentId: form.parentId ? Number(form.parentId) : null, showFor: form.showFor, newTab: form.newTab, isActive: form.isActive };
      if (isNew) body.sortOrder = siblingsOf.reduce((m, r) => Math.max(m, r.sortOrder || 0), 0) + 1;
      if (isNew) await call("/admin/content/menuItems", { method: "POST", body });
      else await call(`/admin/content/menuItems/${id}`, { method: "PUT", body });
      navigate("/admin/menu");
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <>
      <h1 className="ad-h1">{isNew ? "Add menu link" : "Edit menu link"}</h1>
      {error && <div className="ad-alert" role="alert">{error}</div>}
      <form className="ad-panel" onSubmit={save}>
        <label className="ad-field"><span className="ad-label">Link name *</span>
          <input type="text" value={form.label} onChange={set("label")} maxLength={60} placeholder="For example, Events" />
        </label>
        <label className="ad-field"><span className="ad-label">Go to a page</span>
          <select value={quick} onChange={(e) => e.target.value && setForm((f) => ({ ...f, url: e.target.value }))}>
            <option value="">Other address (type below)</option>
            {PAGE_LINKS.map(([u, l]) => <option key={u} value={u}>{l}  ({u})</option>)}
          </select>
        </label>
        <label className="ad-field"><span className="ad-label">Address *</span>
          <input type="text" value={form.url} onChange={set("url")} maxLength={300} placeholder="/events or https://example.com" />
          <small>Use / for a page on this website, for example /events. Use https:// for another website.</small>
        </label>
        <label className="ad-field"><span className="ad-label">Place in menu</span>
          <select value={form.parentId} onChange={set("parentId")} disabled={hasKids}>
            <option value="">Main menu</option>
            {parents.map((p) => <option key={p.id} value={p.id}>Dropdown under: {p.label}</option>)}
          </select>
          {hasKids && <small>This link has dropdown links, so it stays in the main menu.</small>}
        </label>
        <label className="ad-field"><span className="ad-label">Shown to</span>
          <select value={form.showFor} onChange={set("showFor")}>
            {SHOW_FOR.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label className="ad-check"><input type="checkbox" checked={form.newTab} onChange={set("newTab")} /> Open in a new tab</label>
        <label className="ad-check"><input type="checkbox" checked={form.isActive} onChange={set("isActive")} /> Show on website</label>
        <div className="ad-actions">
          <Link className="ad-btn" to="/admin/menu">Cancel</Link>
          <button className="ad-btn gold" disabled={busy}>{busy ? "Saving..." : "Save link"}</button>
        </div>
      </form>
    </>
  );
}

/* ---------------- home page layout ---------------- */

const lBySort = (a, b) => (a.sortOrder - b.sortOrder) || (a.id - b.id);
const typeName = (t) => (SECTION_TYPES.find(([k]) => k === t) || [t, t])[1];
const builtinInfo = (key) => BUILTIN_SECTIONS.find(([k]) => k === key) || [key, key, "/admin"];

function HomeLayoutManager() {
  const call = useCall();
  const [rows, setRows] = React.useState(null);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const load = React.useCallback(() => call("/admin/content/homeSections").then((d) => setRows(d.items)).catch((e) => setError(e.message)), [call]);
  React.useEffect(() => { load(); }, [load]);

  const run = async (fn) => {
    setBusy(true); setError("");
    try { await fn(); await load(); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  const start = () => run(async () => {
    let order = 0;
    for (const [key, name] of BUILTIN_SECTIONS) {
      await call("/admin/content/homeSections", { method: "POST", body: { type: "BUILTIN", builtinKey: key, title: name, align: "left", theme: "light", imageSide: "left", sortOrder: ++order, isActive: true } });
    }
  });

  const move = (row, dir) => run(async () => {
    const list = [...rows].sort(lBySort);
    const i = list.findIndex((r) => r.id === row.id);
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    for (let k = 0; k < list.length; k++) {
      if (list[k].sortOrder !== k + 1) await call(`/admin/content/homeSections/${list[k].id}`, { method: "PUT", body: { sortOrder: k + 1 } });
    }
  });

  const toggle = (row) => run(() => call(`/admin/content/homeSections/${row.id}`, { method: "PUT", body: { isActive: !row.isActive } }));
  const remove = (row) => {
    if (!window.confirm(`Delete the section "${row.title || typeName(row.type)}"? This cannot be undone.`)) return;
    run(() => call(`/admin/content/homeSections/${row.id}`, { method: "DELETE" }));
  };

  const list = rows ? [...rows].sort(lBySort) : [];

  return (
    <>
      <div className="ad-head">
        <div>
          <h1 className="ad-h1">Home page layout</h1>
          <p className="ad-sub">Choose the order of the sections on the home page, hide the ones you don't want, and add new sections.</p>
        </div>
      </div>
      {error && <div className="ad-alert" role="alert">{error}</div>}
      {rows === null && !error && <p className="ad-sub">Loading...</p>}
      {rows && rows.length === 0 && (
        <div className="ad-empty">
          <p>The home page uses its built-in order. Start editing the layout to reorder, hide and add sections.</p>
          <button type="button" className="ad-btn gold" disabled={busy} onClick={start}>{busy ? "Loading..." : "Start editing the layout"}</button>
        </div>
      )}
      {rows && rows.length > 0 && (
        <>
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead><tr><th>Section</th><th>Status</th><th /></tr></thead>
              <tbody>
                {list.map((r, i) => {
                  const b = r.type === "BUILTIN" ? builtinInfo(r.builtinKey) : null;
                  return (
                    <tr key={r.id} className={r.isActive ? "" : "ad-muted"}>
                      <td>
                        <strong>{b ? b[1] : (r.title || typeName(r.type))}</strong>
                        <div className="ad-subtext">{b ? "Built-in section" : typeName(r.type)}</div>
                      </td>
                      <td><strong>{r.isActive ? "Showing" : "Hidden"}</strong></td>
                      <td className="ad-row-actions">
                        <button type="button" className="ad-btn small" disabled={busy || i === 0} onClick={() => move(r, -1)} aria-label="Move up">↑</button>
                        <button type="button" className="ad-btn small" disabled={busy || i === list.length - 1} onClick={() => move(r, 1)} aria-label="Move down">↓</button>
                        {b ? <Link className="ad-btn small" to={b[2]}>Edit content</Link> : <Link className="ad-btn small" to={`/admin/home-layout/${r.id}`}>Edit</Link>}
                        <button type="button" className="ad-btn small" disabled={busy} onClick={() => toggle(r)}>{r.isActive ? "Hide" : "Show"}</button>
                        {!b && <button type="button" className="ad-btn small danger" disabled={busy} onClick={() => remove(r)}>Delete</button>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <h2 className="ad-h2" style={{ marginTop: 28 }}>Add a section</h2>
          <div className="ad-types">
            {SECTION_TYPES.map(([key, name, text]) => (
              <Link key={key} className="ad-type" to={`/admin/home-layout/new/${key}`}>
                <strong>{name}</strong>
                <span>{text}</span>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}

const THEME_BG = [{ value: "light", label: "White" }, { value: "cream", label: "Cream" }, { value: "teal", label: "Teal (light text)" }, { value: "dark", label: "Dark (light text)" }];
const THEME_BANNER = [{ value: "teal", label: "White text (for dark pictures)" }, { value: "light", label: "Dark text (for light pictures)" }];
const ALIGN = [{ value: "left", label: "Left" }, { value: "center", label: "Centre" }, { value: "right", label: "Right" }];
const okUrl = (u) => (u.startsWith("/") && !u.startsWith("//")) || /^https?:\/\/\S+$/i.test(u);

function HomeSectionForm() {
  const call = useCall();
  const navigate = useNavigate();
  const { id, type: newType } = useParams();
  const [form, setForm] = React.useState(null);
  const [type, setType] = React.useState(newType || "");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    const blank = { title: "", subtitle: "", body: "", imageUrl: "", videoUrl: "", buttonText: "", buttonUrl: "", button2Text: "", button2Url: "", align: "left", theme: "light", imageSide: "left", height: "", isActive: true };
    if (!id) {
      if (!SECTION_TYPES.some(([k]) => k === newType)) { setError("Unknown section type."); return undefined; }
      setForm({ ...blank, theme: newType === "BANNER" ? "teal" : newType === "TEXT" ? "cream" : "light" });
      return undefined;
    }
    call("/admin/content/homeSections").then((d) => {
      if (!alive) return;
      const r = d.items.find((x) => String(x.id) === String(id));
      if (!r || r.type === "BUILTIN") { setError("Section not found."); return; }
      setType(r.type);
      setForm(Object.fromEntries(Object.keys(blank).map((k) => [k, r[k] ?? blank[k]])));
    }).catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [call, id, newType]);

  if (!form) {
    return <><h1 className="ad-h1">Section</h1>{error ? <div className="ad-alert">{error}</div> : <p className="ad-sub">Loading...</p>}<Link className="ad-btn" to="/admin/home-layout">Back</Link></>;
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const isBanner = type === "BANNER", isText = type === "TEXT", isSplit = type === "IMAGE_TEXT", isVideo = type === "VIDEO";

  const save = async (e) => {
    e.preventDefault();
    setError("");
    for (const [t, u, n] of [[form.buttonText, form.buttonUrl, "first button"], [form.button2Text, form.button2Url, "second button"]]) {
      if (t.trim() && !okUrl(u.trim())) { setError(`The ${n} needs a link that starts with / or https://`); return; }
    }
    if ((isBanner || isSplit) && !form.imageUrl) { setError("Please add a picture."); return; }
    if (isVideo && !form.videoUrl.trim()) { setError("Paste a YouTube, Vimeo or .mp4 video link."); return; }
    setBusy(true);
    try {
      const body = {
        type, title: form.title.trim() || null, subtitle: form.subtitle.trim() || null, body: form.body.trim() || null,
        imageUrl: form.imageUrl || null, videoUrl: form.videoUrl.trim() || null,
        buttonText: form.buttonText.trim() || null, buttonUrl: form.buttonUrl.trim() || null,
        button2Text: form.button2Text.trim() || null, button2Url: form.button2Url.trim() || null,
        align: form.align, theme: form.theme, imageSide: form.imageSide,
        height: isBanner && String(form.height).trim() ? Number(form.height) : null,
        isActive: form.isActive,
      };
      if (!id) {
        const d = await call("/admin/content/homeSections");
        body.sortOrder = d.items.reduce((m, r) => Math.max(m, r.sortOrder || 0), 0) + 1;
        await call("/admin/content/homeSections", { method: "POST", body });
      } else {
        await call(`/admin/content/homeSections/${id}`, { method: "PUT", body });
      }
      navigate("/admin/home-layout");
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const Field = ({ label, hint, children }) => (
    <label className="ad-field"><span className="ad-label">{label}</span>{children}{hint && <small>{hint}</small>}</label>
  );
  const buttons = (
    <>
      <Field label="Button text (optional)"><input type="text" value={form.buttonText} onChange={set("buttonText")} maxLength={60} /></Field>
      <Field label="Button link" hint="For example /events or https://..."><input type="text" value={form.buttonUrl} onChange={set("buttonUrl")} maxLength={500} /></Field>
      {!isSplit && <>
        <Field label="Second button text (optional)"><input type="text" value={form.button2Text} onChange={set("button2Text")} maxLength={60} /></Field>
        <Field label="Second button link"><input type="text" value={form.button2Url} onChange={set("button2Url")} maxLength={500} /></Field>
      </>}
    </>
  );

  return (
    <>
      <h1 className="ad-h1">{id ? "Edit" : "Add"} {typeName(type).toLowerCase()} section</h1>
      {error && <div className="ad-alert" role="alert">{error}</div>}
      <form className="ad-panel" onSubmit={save}>
        {(isBanner || isSplit) && (
          <div className="ad-field"><span className="ad-label">Picture *</span><ImageField value={form.imageUrl} onChange={(v) => setForm((f) => ({ ...f, imageUrl: v }))} /></div>
        )}
        <Field label={isBanner ? "Heading" : "Heading"}><input type="text" value={form.title} onChange={set("title")} maxLength={200} /></Field>
        {!isSplit && <Field label={isBanner ? "Text" : "Sub-heading"}><input type="text" value={form.subtitle} onChange={set("subtitle")} maxLength={300} /></Field>}
        {(isText || isSplit) && (
          <Field label="Text" hint="Leave an empty line between paragraphs"><textarea rows={6} value={form.body} onChange={set("body")} maxLength={4000} /></Field>
        )}
        {isVideo && <Field label="Video link *" hint="YouTube, Vimeo or a link ending in .mp4"><input type="text" value={form.videoUrl} onChange={set("videoUrl")} maxLength={500} /></Field>}
        {!isVideo && buttons}
        {isSplit && (
          <Field label="Picture side"><select value={form.imageSide} onChange={set("imageSide")}><option value="left">Left</option><option value="right">Right</option></select></Field>
        )}
        {!isSplit && <Field label="Text position"><select value={form.align} onChange={set("align")}>{ALIGN.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>}
        <Field label={isBanner ? "Text colour" : "Background"}>
          <select value={form.theme} onChange={set("theme")}>{(isBanner ? THEME_BANNER : THEME_BG).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
        </Field>
        {isBanner && <Field label="Height in pixels (optional)" hint="Between 200 and 800. Empty = 380"><input type="number" min="200" max="800" value={form.height} onChange={set("height")} /></Field>}
        <label className="ad-check"><input type="checkbox" checked={form.isActive} onChange={set("isActive")} /> Show on website</label>
        <div className="ad-actions">
          <Link className="ad-btn" to="/admin/home-layout">Cancel</Link>
          <button className="ad-btn gold" disabled={busy}>{busy ? "Saving..." : "Save section"}</button>
        </div>
      </form>
    </>
  );
}

/* ---------------- Marketplace banner (home page) ---------------- */

const MB_GROUPS = [
  ["Banner", [
    ["market_title", "Heading", "text", "Shop for the stage"],
    ["market_text", "Text", "textarea", "Costumes, temple jewellery, ghungroo and rentals from vendors who know classical dance."],
    ["market_btn_shop", "Shop button text", "text", "Shop the marketplace"],
    ["market_btn_shop_url", "Shop button link", "link", "/marketplace"],
    ["market_btn_sell", "Sell button text", "text", "Sell on the platform"],
    ["market_btn_sell_url", "Sell button link", "link", "/register?role=vendor"],
    ["market_banner_height", "Banner height (the whole section)", "range", "380", { min: 240, max: 700, unit: "px" }],
  ]],
  ["Banner picture", [
    ["market_img1", "Picture", "image", ""],
    ["market_img_side", "Picture position", "select", "right", [["right", "Right of the text"], ["left", "Left of the text"]]],
    ["market_img_height", "Picture height", "range", "320", { min: 120, max: 700, unit: "px" }],
    ["market_img_width", "Picture maximum width", "range", "400", { min: 120, max: 800, unit: "px" }],
  ]],
  ["Rows below the banner", [
    ["market_show_cats", "Categories row (Shop by category)", "select", "yes", [["yes", "Show"], ["no", "Hide"]]],
    ["market_show_products", "Products row (Featured products)", "select", "yes", [["yes", "Show"], ["no", "Hide"]]],
    ["market_show_vendors", "Vendors row (Vendors to know)", "select", "yes", [["yes", "Show"], ["no", "Hide"]]],
    ["market_cats_title", "Categories heading", "text", "Shop by category"],
    ["market_cats_link", "Categories link text", "text", "All categories"],
    ["market_products_title", "Products heading", "text", "Featured products"],
    ["market_products_link", "Products link text", "text", "View all"],
    ["market_vendors_title", "Vendors heading", "text", "Vendors to know"],
    ["market_vendors_link", "Vendors link text", "text", "View all"],
  ]],
];

function MarketBannerEditor() {
  const call = useCall();
  const [values, setValues] = React.useState(null);
  const [error, setError] = React.useState("");
  const [saved, setSaved] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const keys = MB_GROUPS.flatMap(([, f]) => f.map((x) => x[0]));

  React.useEffect(() => {
    call("/admin/settings").then((d) => {
      if (!("market_img1" in d.labels) || !("market_btn_shop_url" in d.labels)) {
        setError("The server is missing the banner settings. Apply the market-texts and market-banner backend patches, then restart the backend.");
      }
      setValues(Object.fromEntries(keys.map((k) => [k, d.settings[k] || ""])));
    }).catch((e) => setError(e.message));
  }, [call]);

  const save = async (e) => {
    e.preventDefault();
    setError(""); setSaved(false);
    for (const [, fields] of MB_GROUPS) {
      for (const [k, label, kind] of fields) {
        const v = (values[k] || "").trim();
        if (kind === "link" && v && !((v.startsWith("/") && !v.startsWith("//")) || /^https:\/\/\S+$/i.test(v))) {
          setError(`${label} must start with / (a page on this website) or https://`); return;
        }
      }
    }
    setBusy(true);
    try {
      const body = Object.fromEntries(keys.map((k) => [k, (values[k] || "").trim()]));
      body.market_img2 = "";
      body.market_img3 = "";
      const d = await call("/admin/settings", { method: "PUT", body });
      setValues(Object.fromEntries(keys.map((k) => [k, d.settings[k] || ""])));
      setSaved(true);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <>
      <div className="ad-head">
        <div>
          <h1 className="ad-h1">Marketplace banner</h1>
          <p className="ad-sub">The Marketplace section on the home page. Leave a box empty to use the text shown in grey.</p>
        </div>
        <Link className="ad-btn" to="/admin/home-layout">← Back</Link>
      </div>
      {error && <div className="ad-alert" role="alert">{error}</div>}
      {!values && !error && <p className="ad-sub">Loading...</p>}
      {values && (
        <form onSubmit={save}>
          {MB_GROUPS.map(([group, fields]) => (
            <div className="ad-panel" key={group} style={{ marginBottom: 18 }}>
              <h2 className="ad-h2">{group}</h2>
              {group === "Banner picture" && <p className="ad-sub">One tall picture (about 800 x 1000 px) shown in an arch next to the heading. Leave it empty to show no picture. Remove it with the button, then click Save banner.</p>}
              {fields.map(([k, label, kind, def, opts]) => (
                <div className="ad-field" key={k}>
                  <span className="ad-label">{label}</span>
                  {kind === "image" ? (
                    <>
                      <ImageField value={values[k] || ""} onChange={(v) => setValues({ ...values, [k]: v })} />
                      {values[k] && <button type="button" className="ad-btn small danger" style={{ marginTop: 8 }} onClick={() => setValues({ ...values, [k]: "" })}>Remove picture</button>}
                    </>
                  ) : kind === "range" ? (
                    <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                      <input type="range" min={opts.min} max={opts.max} value={Math.min(opts.max, Math.max(opts.min, Number(values[k]) || Number(def)))} onChange={(e) => setValues({ ...values, [k]: e.target.value })} aria-label={label} style={{ flex: "1 1 160px", minWidth: 120, accentColor: "#064b4b" }} />
                      <input type="number" min={opts.min} max={opts.max} value={values[k] || ""} placeholder={def} onChange={(e) => setValues({ ...values, [k]: e.target.value })} style={{ width: 90 }} aria-label={label + " in " + opts.unit} />
                      <span>{opts.unit}</span>
                      {values[k] && <button type="button" className="ad-btn small" onClick={() => setValues({ ...values, [k]: "" })}>Automatic</button>}
                    </div>
                  ) : kind === "select" ? (
                    <select value={values[k] || def} onChange={(e) => setValues({ ...values, [k]: e.target.value })}>
                      {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  ) : kind === "textarea" ? (
                    <textarea rows={3} maxLength={500} value={values[k]} placeholder={def} onChange={(e) => setValues({ ...values, [k]: e.target.value })} />
                  ) : (
                    <input type="text" maxLength={500} value={values[k]} placeholder={def} onChange={(e) => setValues({ ...values, [k]: e.target.value })} />
                  )}
                  {kind === "link" && <small>A page on this website, like /events, or an https:// address</small>}
                </div>
              ))}
            </div>
          ))}
          <p className="ad-sub">The category, product and vendor items themselves are managed in the Marketplace menu.</p>
          <div className="ad-actions">
            {saved && <span className="ad-ok">Saved ✓</span>}
            <button className="ad-btn gold" disabled={busy}>{busy ? "Saving..." : "Save banner"}</button>
          </div>
        </form>
      )}
    </>
  );
}

/* ---------------- dashboard ---------------- */

function Dashboard() {
  const call = useCall();
  const [counts, setCounts] = React.useState(null);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let off = false;
    Promise.all([
      call("/admin/content/banners"),
      call("/admin/content/items"),
      call("/admin/content/events"),
    ])
      .then(([b, i, e]) => {
        if (off) return;
        const c = { banners: b.items, events: e.items };  // keys match each section's path
        for (const s of SECTIONS.filter((x) => x.section)) c[s.path] = i.items.filter((r) => r.section === s.section);
        setCounts(c);
      })
      .catch((err) => !off && setError(err.message));
    return () => { off = true; };
  }, [call]);

  return (
    <>
      <h1 className="ad-h1">Dashboard</h1>
      <p className="ad-sub">Everything on the home page is controlled from here. Pick a section to edit.</p>
      {error && <div className="ad-alert">{error}</div>}
      <div className="ad-cards">
        {SECTIONS.map((s) => {
          const rows = counts?.[s.path] || [];
          return (
            <Link key={s.path} to={`/admin/${s.path}`} className="ad-card">
              <strong>{s.label}</strong>
              <span className="ad-big">{counts ? rows.filter((r) => r.isActive).length : "–"}</span>
              <small>{counts ? `showing · ${rows.length} total` : "loading..."}</small>
            </Link>
          );
        })}
        <Link to="/admin/headings" className="ad-card">
          <strong>Section headings</strong>
          <span className="ad-big">Aa</span>
          <small>edit titles &amp; sub-titles</small>
        </Link>
        <Link to="/admin/events" className="ad-card">
          <strong>Events management</strong>
          <span className="ad-big">↗</span>
          <small>manage all event listings</small>
        </Link>
        <Link to="/admin/event-categories" className="ad-card">
          <strong>Event categories</strong>
          <span className="ad-big">☰</span>
          <small>tabs on the Events page</small>
        </Link>
        <Link to="/admin/event-bookings" className="ad-card">
          <strong>Bookings</strong>
          <span className="ad-big">✉</span>
          <small>ticket requests &amp; registrations</small>
        </Link>
        <Link to="/admin/event-requests" className="ad-card">
          <strong>Event requests</strong>
          <span className="ad-big">✉</span>
          <small>events sent by organizers</small>
        </Link>
        <Link to="/admin/website-settings" className="ad-card">
          <strong>Website settings</strong>
          <span className="ad-big">⚙</span>
          <small>logo, colours and site identity</small>
        </Link>
        {MARKET_CONFIGS.map((m) => (
          <Link key={m.path} to={`/admin/${m.path}`} className="ad-card">
            <strong>{m.label}</strong>
            <span className="ad-big">↗</span>
            <small>{m.help.split(".")[0]}</small>
          </Link>
        ))}
      </div>
    </>
  );
}

/* ---------------- video field (upload goes straight to Vercel Blob) ---------------- */
function VideoField({ value, onChange }) {
  const call = useCall();
  const [pct, setPct] = React.useState(null);
  const [error, setError] = React.useState("");
  const isFile = /\.(mp4|webm|mov|m4v|mp3)(\?.*)?$/i.test(value || "");

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!/\.(mp4|webm|mov|m4v|mp3)$/i.test(file.name)) { setError("Choose an MP4, WebM, MOV or MP3 file."); return; }
    if (file.size > 200 * 1024 * 1024) { setError("This video is larger than 200 MB. Upload it to YouTube and paste the link instead."); return; }
    setError("");
    setPct(0);
    try {
      const { clientToken, pathname } = await call("/admin/video-upload-token", { method: "POST", body: { name: file.name } });
      const blob = await blobPut(pathname, file, {
        access: "public",
        token: clientToken,
        multipart: file.size > 8 * 1024 * 1024,
        onUploadProgress: ({ percentage }) => setPct(Math.round(percentage)),
      });
      onChange(blob.url);
    } catch (err) {
      setError(err.message || "Upload failed.");
    } finally {
      setPct(null);
    }
  };

  return (
    <div className="ad-image" style={{ alignItems: "flex-start" }}>
      {isFile ? <video src={value} controls preload="metadata" style={{ width: 200, borderRadius: 8, background: "#000" }} /> : <div className="ad-noimg">{value ? "Link" : "No video"}</div>}
      <div className="ad-image-side">
        <label className="ad-btn small">
          {pct !== null ? `Uploading ${pct}%...` : isFile ? "Change video" : "Upload video"}
          <input type="file" accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v,.mp3,audio/mpeg" onChange={pick} hidden disabled={pct !== null} />
        </label>
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="or paste a YouTube / Vimeo / .mp4 link"
        />
        {error && <div className="ad-alert" role="alert">{error}</div>}
      </div>
    </div>
  );
}

/* ---------------- image field ---------------- */

function ImageField({ value, onChange }) {
  const call = useCall();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setError("Image is larger than 5 MB."); return; }
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await call("/admin/upload", { method: "POST", body: form });
      onChange(res.url);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ad-image">
      {value ? <img src={value} alt="" /> : <div className="ad-noimg">No image</div>}
      <div className="ad-image-side">
        <label className="ad-btn small">
          {busy ? "Uploading..." : value ? "Change image" : "Upload image"}
          <input type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={pick} hidden disabled={busy} />
        </label>
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="or paste /images/... or https://..."
          aria-label="Image address"
        />
        {value && !busy && (
          <button type="button" className="ad-btn small" style={{ color: "#b3261e", borderColor: "#b3261e", alignSelf: "flex-start" }} onClick={() => { setError(""); onChange(""); }}>
            Remove image
          </button>
        )}
        {error && <span className="ad-err">{error}</span>}
      </div>
    </div>
  );
}

/* ---------------- add / edit form ---------------- */

const toInput = (f, v) => {
  if (f.type === "checkbox") return v === undefined ? Boolean(f.default) : Boolean(v);
  if (f.type === "date") return v ? String(v).slice(0, 10) : "";
  if (v === undefined || v === null) return f.default !== undefined ? f.default : "";
  return v;
};

function AdModalWrap({ children }) {
  return <div className="ad-modal" role="dialog" aria-modal="true">{children}</div>;
}

function EditForm({ cfg, item, onSave, onCancel, saving, error, opts = {}, asPage = false }) {
  const [values, setValues] = React.useState(() =>
    Object.fromEntries(cfg.fields.map((f) => [f.name, toInput(f, item?.[f.name])]))
  );
  const set = (name, v) => setValues((p) => ({ ...p, [name]: v }));

  const submit = (e) => {
    e.preventDefault();
    const body = {};
    for (const f of cfg.fields) {
      const v = values[f.name];
      if (f.type === "number") body[f.name] = v === "" ? (f.empty ? null : 0) : Number(v);
      else if (f.type === "select") body[f.name] = v === "" || v === null ? null : f.options ? v : Number(v);
      else if (f.type === "checkbox") body[f.name] = Boolean(v);
      else if (f.type === "date") body[f.name] = v || null;
      else body[f.name] = typeof v === "string" ? v.trim() || null : v;
    }
    onSave(body);
  };

  const Wrap = asPage ? React.Fragment : AdModalWrap;

  return (
    <Wrap>
      <form className={asPage ? "ad-panel ae-form" : "ad-dialog"} onSubmit={submit}>
        {!asPage && <h2>{item ? `Edit ${cfg.single}` : `Add ${cfg.single}`}</h2>}
        {error && <div className="ad-alert" role="alert">{error}</div>}

        {cfg.fields.map((f) => (
          <div className="ad-field" key={f.name}>
            {f.type === "checkbox" ? (
              <label className="ad-check">
                <input type="checkbox" checked={values[f.name]} onChange={(e) => set(f.name, e.target.checked)} />
                {f.label}
              </label>
            ) : (
              <>
                <span className="ad-label">{f.label}{f.required && " *"}</span>
                {f.type === "image" ? (
                  <ImageField value={values[f.name]} onChange={(v) => set(f.name, v)} />
                ) : f.type === "video" ? (
                  <VideoField value={values[f.name]} onChange={(v) => set(f.name, v)} />
                ) : f.type === "textarea" ? (
                  <textarea rows={f.rows || 3} value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} />
                ) : f.type === "color" ? (
                  <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                    <input type="color" aria-label={f.label} value={/^#[0-9a-fA-F]{6}$/.test(values[f.name] || "") ? values[f.name] : "#ffffff"} onChange={(e) => set(f.name, e.target.value)} style={{ width: 56, height: 40, padding: 2 }} />
                    <input type="text" value={values[f.name] || ""} placeholder="#ffffff" maxLength={7} onChange={(e) => set(f.name, e.target.value)} style={{ width: 120 }} aria-label={f.label + " code"} />
                    {values[f.name] && <button type="button" className="ad-btn small" onClick={() => set(f.name, "")}>Default</button>}
                  </div>
                ) : f.type === "icon" ? (
                  <select value={values[f.name]} onChange={(e) => set(f.name, e.target.value)}>
                    <option value="">(none)</option>
                    {(f.icons || ICON_NAMES).map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                ) : f.type === "select" ? (
                  <select value={values[f.name]} onChange={(e) => set(f.name, e.target.value)}>
                    {!(f.options || []).some((o) => o && o.value === "") && <option value="">{f.options ? "Choose..." : "(none)"}</option>}
                    {f.options
                      ? f.options.map((o) => (typeof o === "string" ? { value: o, label: o } : o)).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)
                      : (opts[f.name] || []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : (
                  <>
                    <input
                      type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
                      step={f.step}
                      min={f.type === "number" ? 0 : undefined}
                      value={values[f.name]}
                      onChange={(e) => set(f.name, e.target.value)}
                      required={f.required && f.type !== "image"}
                      list={f.list ? `list-${f.name}` : undefined}
                    />
                    {f.list && <datalist id={`list-${f.name}`}>{f.list.map((o) => <option key={o} value={o} />)}</datalist>}
                  </>
                )}
                {f.hint && <small>{f.hint}</small>}
              </>
            )}
          </div>
        ))}

        <div className="ad-actions">
          <button type="button" className="ad-btn" onClick={onCancel}>Cancel</button>
          <button className="ad-btn gold" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
        </div>
      </form>
    </Wrap>
  );
}

/* ---------------- list + add/edit/delete for one section ---------------- */

/* choices for "select" fields that list other records (e.g. the category of a product) */
function useSelectOptions(cfg) {
  const call = useCall();
  const [opts, setOpts] = React.useState({});
  React.useEffect(() => {
    let alive = true;
    Object.entries(cfg.selects || {}).forEach(([field, src]) => {
      call(`/admin/content/${src.resource}`)
        .then((d) => alive && setOpts((p) => ({ ...p, [field]: d.items.map((i) => ({ value: i.id, label: i[src.label] })) })))
        .catch(() => {});
    });
    return () => { alive = false; };
  }, [call, cfg]);
  return opts;
}

function Manager({ cfg }) {
  const call = useCall();
  const [rows, setRows] = React.useState(null);
  const [error, setError] = React.useState("");
  const [editing, setEditing] = React.useState(null); // null | "new" | row
  const [saving, setSaving] = React.useState(false);
  const [formError, setFormError] = React.useState("");

  const opts = useSelectOptions(cfg);

  const url = `/admin/content/${cfg.resource}`;
  const load = React.useCallback(() => {
    setError("");
    return call(cfg.section ? `${url}?section=${cfg.section}` : url)
      .then((d) => setRows(d.items))
      .catch((e) => setError(e.message));
  }, [call, cfg.section, url]);

  React.useEffect(() => { setRows(null); setEditing(null); load(); }, [load]);

  const save = async (body) => {
    setSaving(true);
    setFormError("");
    try {
      if (editing === "new") {
        await call(url, { method: "POST", body: cfg.section ? { ...body, section: cfg.section } : body });
      } else {
        await call(`${url}/${editing.id}`, { method: "PUT", body });
      }
      setEditing(null);
      await load();
    } catch (e) {
      setFormError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (row) => {
    try { await call(`${url}/${row.id}`, { method: "PUT", body: { isActive: !row.isActive } }); await load(); }
    catch (e) { setError(e.message); }
  };

  const remove = async (row) => {
    if (!window.confirm(`Delete "${row[cfg.titleField] || "this item"}"? This cannot be undone.`)) return;
    try { await call(`${url}/${row.id}`, { method: "DELETE" }); await load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <>
      <div className="ad-head">
        <div>
          <h1 className="ad-h1">{cfg.label}</h1>
          <p className="ad-sub">{cfg.help}</p>
        </div>
        {cfg.page !== false ? (
          <Link to={`/admin/${cfg.path}/new`} className="ad-btn gold">+ Add {cfg.single}</Link>
        ) : (
          <button type="button" className="ad-btn gold" onClick={() => { setFormError(""); setEditing("new"); }}>
            + Add {cfg.single}
          </button>
        )}
      </div>

      {error && <div className="ad-alert">{error}</div>}
      {rows === null && !error && <p className="ad-sub">Loading...</p>}
      {rows && rows.length === 0 && <div className="ad-empty">Nothing here yet. Click “Add {cfg.single}”.</div>}

      {rows && rows.length > 0 && (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                {cfg.imageField && <th>Picture</th>}
                <th>Details</th>
                <th>Order</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={r.isActive ? "" : "off"}>
                  {cfg.imageField && (
                    <td>{r[cfg.imageField] ? <img className="ad-thumb" src={r[cfg.imageField]} alt="" /> : <span className="ad-noimg tiny">–</span>}</td>
                  )}
                  <td>
                    <strong>{r[cfg.titleField] || "(no title)"}</strong>
                    {cfg.subFn && <div className="ad-subtext">{cfg.subFn(r, opts)}</div>}
                    {cfg.subField && r[cfg.subField] && <div className="ad-subtext">{String(r[cfg.subField]).replace(/\n/g, " ")}</div>}
                    {r.endDate && <div className="ad-subtext">Hides after {String(r.endDate).slice(0, 10)}</div>}
                  </td>
                  <td>{r.sortOrder}</td>
                  <td>
                    <button type="button" className={`ad-pill ${r.isActive ? "on" : ""}`} onClick={() => toggle(r)}>
                      {r.isActive ? "Showing" : "Hidden"}
                    </button>
                  </td>
                  <td className="ad-row-actions">
                    {cfg.page !== false ? (
                      <Link to={`/admin/${cfg.path}/${r.id}`} className="ad-btn small">Edit</Link>
                    ) : (
                      <button type="button" className="ad-btn small" onClick={() => { setFormError(""); setEditing(r); }}>Edit</button>
                    )}
                    <button type="button" className="ad-btn small danger" onClick={() => remove(r)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <EditForm
          key={editing === "new" ? "new" : editing.id}
          cfg={cfg}
          item={editing === "new" ? null : editing}
          saving={saving}
          opts={opts}
          error={formError}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}
    </>
  );
}

/* ---------------- add / edit one item (a full page) ---------------- */

function ItemPage({ cfg }) {
  const call = useCall();
  const navigate = useNavigate();
  const { id } = useParams();
  const isNew = !id || id === "new";
  const opts = useSelectOptions(cfg);
  const [item, setItem] = React.useState(isNew ? null : undefined); // undefined = loading
  const [error, setError] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const url = `/admin/content/${cfg.resource}`;

  React.useEffect(() => {
    if (isNew) { setItem(null); return; }
    let alive = true;
    call(cfg.section ? `${url}?section=${cfg.section}` : url)
      .then((d) => {
        if (!alive) return;
        const row = d.items.find((x) => String(x.id) === String(id));
        if (row) setItem(row); else { setItem(null); setError("Not found."); }
      })
      .catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [call, cfg, url, id, isNew]);

  const save = async (body) => {
    setSaving(true); setError("");
    try {
      if (isNew) await call(url, { method: "POST", body: cfg.section ? { ...body, section: cfg.section } : body });
      else await call(`${url}/${id}`, { method: "PUT", body });
      navigate(`/admin/${cfg.path}`);
    } catch (e) {
      setError(e.message);
      window.scrollTo(0, 0);
    } finally { setSaving(false); }
  };

  return (
    <>
      <div className="ad-head">
        <div>
          <h1 className="ad-h1">{isNew ? `Add ${cfg.single}` : `Edit ${cfg.single}`}</h1>
          <p className="ad-sub">{cfg.help}</p>
        </div>
        <Link to={`/admin/${cfg.path}`} className="ad-btn">← Back</Link>
      </div>
      {error && <div className="ad-alert" role="alert">{error}</div>}
      {item === undefined && !error && <p className="ad-sub">Loading...</p>}
      {item !== undefined && (isNew || item) && (
        <EditForm
          key={isNew ? "new" : item.id}
          asPage
          cfg={cfg}
          item={isNew ? null : item}
          saving={saving}
          opts={opts}
          error=""
          onSave={save}
          onCancel={() => navigate(`/admin/${cfg.path}`)}
        />
      )}
    </>
  );
}

/* ---------------- section headings ---------------- */

const HEADING_DEFAULTS = {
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

function Headings() {
  const call = useCall();
  const [data, setData] = React.useState(null);
  const [values, setValues] = React.useState({});
  const [error, setError] = React.useState("");
  const [saved, setSaved] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    call("/admin/settings")
      .then((d) => { setData(d); setValues(d.settings); })
      .catch((e) => setError(e.message));
  }, [call]);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setError(""); setSaved(false);
    try {
      const body = Object.fromEntries(Object.keys(data.labels).map((k) => [k, values[k] ?? ""]));
      const d = await call("/admin/settings", { method: "PUT", body });
      setData(d); setValues(d.settings); setSaved(true);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <>
      <h1 className="ad-h1">Section headings</h1>
      <p className="ad-sub">The titles and sub-titles above each home page section.</p>
      {error && <div className="ad-alert">{error}</div>}
      {!data && !error && <p className="ad-sub">Loading...</p>}
      {data && (
        <form className="ad-panel" onSubmit={save}>
          {Object.entries(data.labels).map(([key, label]) => (
            <div className="ad-field" key={key}>
              <span className="ad-label">{label}</span>
              <input type="text" value={values[key] ?? ""} maxLength={500} placeholder={HEADING_DEFAULTS[key] ? `Shown now: ${HEADING_DEFAULTS[key]}` : ""} onChange={(e) => setValues({ ...values, [key]: e.target.value })} />
            </div>
          ))}
          <div className="ad-actions">
            {saved && <span className="ad-ok">Saved ✓</span>}
            <button className="ad-btn gold" disabled={busy}>{busy ? "Saving..." : "Save headings"}</button>
          </div>
        </form>
      )}
    </>
  );
}


/* ---------------- website settings (logo, favicon, colours) ---------------- */

function ColorField({ spec, value, onChange }) {
  const current = value || spec.def;
  const [draft, setDraft] = React.useState(current);
  React.useEffect(() => setDraft(current), [current]);

  // a colour equal to the built-in one is stored as "" (= default)
  const commit = (v) => onChange(v.toLowerCase() === spec.def.toLowerCase() ? "" : v.toLowerCase());
  const typed = (v) => {
    const withHash = v.startsWith("#") ? v : "#" + v;
    setDraft(withHash);
    if (HEX.test(withHash)) commit(withHash);
  };

  return (
    <div className="at-row">
      <div className="at-info">
        <strong>{spec.label}</strong>
        <small>{spec.help}</small>
      </div>
      <input className="at-swatch" type="color" value={current} onChange={(e) => commit(e.target.value)} aria-label={spec.label} />
      <input className={`at-hex ${HEX.test(draft) ? "" : "bad"}`} value={draft} maxLength={7} onChange={(e) => typed(e.target.value)} aria-label={`${spec.label} code`} />
      <button type="button" className="ad-btn small" disabled={!value} onClick={() => onChange("")}>
        {value ? "Reset" : "Default"}
      </button>
    </div>
  );
}

function NumberField({ spec, value, onChange }) {
  const has = value !== "" && value !== undefined && value !== null;
  const current = has ? Number(value) : spec.def;
  return (
    <div className="at-row">
      <div className="at-info">
        <strong>{spec.label}</strong>
        <small>{spec.help || `${spec.min} to ${spec.max} px`}</small>
      </div>
      <input className="at-range" type="range" min={spec.min} max={spec.max} value={Math.min(spec.max, Math.max(spec.min, current))} onChange={(e) => onChange(e.target.value)} aria-label={spec.label} />
      <input className="at-num" type="number" min={spec.min} max={spec.max} value={has ? value : ""} placeholder={String(spec.def)} onChange={(e) => onChange(e.target.value)} aria-label={`${spec.label} in pixels`} />
      <span className="at-unit">px</span>
      <button type="button" className="ad-btn small" disabled={!has} onClick={() => onChange("")}>{has ? "Reset" : "Default"}</button>
    </div>
  );
}

function ChoiceField({ spec, value, onChange }) {
  return (
    <div className="at-row">
      <div className="at-info">
        <strong>{spec.label}</strong>
        <small>{spec.help}</small>
      </div>
      <select className="at-select" value={value || ""} onChange={(e) => onChange(e.target.value)} aria-label={spec.label}>
        <option value="">Default (as designed)</option>
        {spec.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}

function presetIsOn(t, values) {
  const v = values || {};
  const keys = Object.keys(t.values || {});
  if (!keys.length) return !PRESET_KEYS.some((k) => v[k]); // the original look = nothing customised
  return keys.every((k) => String(v[k] || "").toLowerCase() === String(t.values[k]).toLowerCase());
}

function ThemePresets({ onPick, values }) {
  return (
    <div className="at-presets">
      {THEME_PRESETS.map((t) => {
        const on = presetIsOn(t, values);
        return (
          <button type="button" key={t.name} className={"at-preset" + (on ? " on" : "")} aria-pressed={on} onClick={() => onPick(t)}>
            <span className="at-preset-swatch">{t.swatch.map((c) => <i key={c} style={{ background: c }} />)}</span>
            <strong>{t.name}</strong>
            <small>{t.note}</small>
            {on && <span className="at-preset-tag">Selected</span>}
          </button>
        );
      })}
    </div>
  );
}

function HeroSizePanel() {
  const call = useCall();
  const { update } = useSiteTheme();
  const specs = THEME_NUMBERS.filter((n) => n.key.startsWith("hero"));
  const [values, setValues] = React.useState(null);
  const [msg, setMsg] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  React.useEffect(() => {
    call("/admin/settings")
      .then((d) => setValues(Object.fromEntries(specs.map((s) => [s.key, d.settings[s.key] || ""]))))
      .catch((e) => setMsg(e.message));
  }, [call]);
  const save = async () => {
    setMsg("");
    for (const s of specs) {
      const v = values[s.key];
      if (v && !(/^\d{1,4}$/.test(String(v)) && Number(v) >= s.min && Number(v) <= s.max)) { setMsg(`${s.label} must be between ${s.min} and ${s.max}`); return; }
    }
    setBusy(true);
    try {
      const d = await call("/admin/settings", { method: "PUT", body: Object.fromEntries(specs.map((s) => [s.key, values[s.key] || ""])) });
      setValues(Object.fromEntries(specs.map((s) => [s.key, d.settings[s.key] || ""])));
      update(d.settings);
      setMsg("Saved ✓ The website uses the new size now.");
    } catch (err) { setMsg(err.message); } finally { setBusy(false); }
  };
  if (!values) return msg ? <div className="ad-alert" role="alert">{msg}</div> : null;
  return (
    <div className="ad-panel" style={{ marginTop: 18 }}>
      <h2 className="ad-h2">Banner size</h2>
      {specs.map((s) => (
        <div className="ad-field" key={s.key}>
          <span className="ad-label">{s.label}</span>
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <input type="range" min={s.min} max={s.max} value={Math.min(s.max, Math.max(s.min, Number(values[s.key]) || s.def))} onChange={(e) => setValues({ ...values, [s.key]: e.target.value })} aria-label={s.label} style={{ flex: "1 1 160px", minWidth: 120, accentColor: "#064b4b" }} />
            <input type="number" min={s.min} max={s.max} value={values[s.key] || ""} placeholder={String(s.def)} onChange={(e) => setValues({ ...values, [s.key]: e.target.value })} style={{ width: 90 }} aria-label={s.label + " in px"} />
            <span>px</span>
            {values[s.key] && <button type="button" className="ad-btn small" onClick={() => setValues({ ...values, [s.key]: "" })}>Automatic</button>}
          </div>
        </div>
      ))}
      <div className="ad-actions">
        {msg && <span className={msg.startsWith("Saved") ? "ad-ok" : "ad-alert"} role="status">{msg}</span>}
        <button type="button" className="ad-btn gold" disabled={busy} onClick={save}>{busy ? "Saving..." : "Save banner size"}</button>
      </div>
    </div>
  );
}

function WebsiteSettings() {
  const call = useCall();
  const { update } = useSiteTheme();
  const [values, setValues] = React.useState(null); // only customised settings; "" or missing = default
  const [error, setError] = React.useState("");
  const [saved, setSaved] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    call("/admin/settings")
      .then((d) => setValues(Object.fromEntries(THEME_KEYS.filter((k) => d.settings[k]).map((k) => [k, d.settings[k]]))))
      .catch((e) => setError(e.message));
  }, [call]);

  React.useEffect(() => {
    if (values) ensureFonts(values);
    return () => { try { ensureFonts(JSON.parse(localStorage.getItem("cdp_theme") || "{}")); } catch { /* ignore */ } };
  }, [values]);

  if (!values) {
    return (
      <>
        <h1 className="ad-h1">Website settings</h1>
        {error ? <div className="ad-alert">{error}</div> : <p className="ad-sub">Loading...</p>}
      </>
    );
  }

  const set = (key) => (v) => { setValues((p) => ({ ...p, [key]: v })); setSaved(false); };
  const c = Object.fromEntries(THEME_COLORS.map((x) => [x.key, values[x.key] || x.def]));
  const logo = values.site_logo_url || "";
  const RADIUS = { sharp: 0, small: 6, medium: 14, large: 24 };
  const SHADOW = { none: "none", soft: "0 6px 18px rgba(0,0,0,.08)", strong: "0 12px 32px rgba(0,0,0,.22)" };
  const radius = RADIUS[values.corner_style] ?? 8;
  const shadow = SHADOW[values.card_shadow] || "none";
  const logoPx = Math.round(Math.min(160, Math.max(24, Number(values.logo_height) || 58)) * 0.55);
  const heroPx = Math.round((Number(values.hero_height) || 430) * 0.22);

  // readability checks, shown as gentle warnings
  const warnings = [];
  if (contrastRatio(c.color_text, c.color_background) < 4.5) warnings.push("Text colour is hard to read on the page background.");
  if (contrastRatio(c.color_text, c.color_card) < 4.5) warnings.push("Text colour is hard to read on the card background.");
  if (contrastRatio("#ffffff", c.color_primary) < 4.5) warnings.push("White text on the primary colour is hard to read (header and buttons).");
  if (contrastRatio(c.color_primary, c.color_secondary) < 3) warnings.push("Primary text on the gold buttons is hard to read.");

  const save = async (e) => {
    e.preventDefault();
    setError(""); setSaved(false);
    const bad = THEME_COLORS.find((x) => values[x.key] && !HEX.test(values[x.key]));
    if (bad) { setError(`${bad.label} must be a code like #064b4b.`); return; }
    const badNum = THEME_NUMBERS.find((n) => values[n.key] && !(/^\d{1,4}$/.test(String(values[n.key])) && Number(values[n.key]) >= n.min && Number(values[n.key]) <= n.max));
    if (badNum) { setError(`${badNum.label} must be a whole number from ${badNum.min} to ${badNum.max}.`); return; }
    setBusy(true);
    try {
      const body = Object.fromEntries(THEME_KEYS.map((k) => [k, values[k] || ""]));
      const d = await call("/admin/settings", { method: "PUT", body });
      update(d.settings); // the website uses the new look straight away
      setSaved(true);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <>
      <h1 className="ad-h1">Website settings</h1>
      <p className="ad-sub">Logo, favicon and colours used on every page of the website. Changes apply as soon as you save.</p>
      {error && <div className="ad-alert" role="alert">{error}</div>}

      <form onSubmit={save}>
        <div className="ad-panel at-panel">
          <h2>Theme presets</h2>
          <p className="ad-sub">Pick a ready-made look. It sets colours, fonts, corners and shadow. Your logo and sizes stay. You can still change anything below, and nothing changes on the website until you save.</p>
          <ThemePresets values={values} onPick={(t) => { setValues((p) => ({ ...Object.fromEntries(Object.entries(p).filter(([k]) => !PRESET_KEYS.includes(k))), ...t.values })); setSaved(false); }} />

          <h2>Logo &amp; favicon</h2>
          <div className="ad-field">
            <span className="ad-label">Website logo</span>
            <ImageField value={logo} onChange={set("site_logo_url")} />
            <small>Shown in the header, footer and login page. A PNG with a transparent background works best.</small>
          </div>
          <div className="ad-field">
            <span className="ad-label">Favicon (browser tab icon)</span>
            <ImageField value={values.site_favicon_url || ""} onChange={set("site_favicon_url")} />
            <small>Small square picture, for example 64 x 64 px.</small>
          </div>

          <h2>Logo size</h2>
          <p className="ad-sub">Make a small logo bigger or a large one smaller. Empty means the built-in size.</p>
          {THEME_NUMBERS.filter((n) => n.key.includes("logo")).map((spec) => (
            <NumberField key={spec.key} spec={spec} value={values[spec.key] || ""} onChange={set(spec.key)} />
          ))}

          <h2>Home banner</h2>
          <p className="ad-sub">Size and fit of the big picture at the top of the home page. The picture itself is set in Home banner.</p>
          {THEME_NUMBERS.filter((n) => n.key.startsWith("hero")).map((spec) => (
            <NumberField key={spec.key} spec={spec} value={values[spec.key] || ""} onChange={set(spec.key)} />
          ))}
          {THEME_CHOICES.filter((c) => c.key.startsWith("hero")).map((spec) => (
            <ChoiceField key={spec.key} spec={spec} value={values[spec.key] || ""} onChange={set(spec.key)} />
          ))}

          <h2>Brand colours</h2>
          <p className="ad-sub">Darker and lighter shades of the primary colour are created automatically.</p>
          {THEME_COLORS.map((spec) => (
            <ColorField key={spec.key} spec={spec} value={values[spec.key] || ""} onChange={set(spec.key)} />
          ))}

          <h2>Fonts and shape</h2>
          <p className="ad-sub">Fonts load from Google Fonts. These settings do not change this admin panel.</p>
          {THEME_CHOICES.filter((c) => !c.key.startsWith("hero")).map((spec) => (
            <ChoiceField key={spec.key} spec={spec} value={values[spec.key] || ""} onChange={set(spec.key)} />
          ))}

          {warnings.map((w) => <div className="ad-alert" key={w}>{w}</div>)}

          <h2>Preview</h2>
          <div className="at-preview" style={{ background: c.color_background, color: c.color_text, borderColor: c.color_line, fontFamily: values.font_body ? `'${values.font_body}', sans-serif` : undefined, borderRadius: radius }}>
            <div className="at-bar" style={{ background: c.color_primary }}>
              {logo ? <img src={logo} alt="" style={{ height: logoPx, maxHeight: "none", maxWidth: 200 }} /> : <span className="at-logo" style={{ borderColor: c.color_secondary_light, color: c.color_secondary_light }}>LOGO</span>}
              <span>Home</span><span>Events</span><span>Marketplace</span>
            </div>
            <div className="at-hero" style={{ height: heroPx, background: c.color_primary }}>
              <span>Home banner, {Number(values.hero_height) || "automatic"}{values.hero_height ? " px" : ""}</span>
            </div>
            <div className="at-body">
              <h3 style={{ color: c.color_primary, fontFamily: values.font_heading ? `'${values.font_heading}', serif` : undefined }}>Celebrating India's classical dance heritage</h3>
              <div className="at-card" style={{ background: c.color_card, borderColor: c.color_line, borderRadius: radius, boxShadow: shadow }}>
                <strong>Classical Dance Festival 2027</strong>
                <p>Kalakshetra Auditorium, Chennai</p>
              </div>
              <div className="at-buttons">
                <button type="button" style={{ background: c.color_primary, color: "#fff", borderRadius: radius }}>Primary button</button>
                <button type="button" style={{ background: `linear-gradient(${c.color_secondary_light}, ${c.color_secondary})`, color: c.color_primary, borderRadius: radius }}>Gold button</button>
              </div>
            </div>
          </div>

          <div className="ad-actions">
            {saved && <span className="ad-ok">Saved ✓ The website now uses this look.</span>}
            <button type="button" className="ad-btn" onClick={() => { setValues({}); setSaved(false); }}>Reset everything to default</button>
            <button className="ad-btn gold" disabled={busy}>{busy ? "Saving..." : "Save website settings"}</button>
          </div>
        </div>
      </form>
    </>
  );
}

/* ---------------- add / edit an event (a full page) ---------------- */

const EMPTY_EVENT = {
  title: "", category: "", danceForm: "", startDate: "", endDate: "", venue: "", city: "",
  ticketType: "Paid", price: "", bookingMode: "", description: "", organizer: "",
  imageUrl: "", linkUrl: "", showOnHome: true, sortOrder: 1, isActive: true,
};

const fromRow = (r) => ({
  title: r.title || "", category: r.category || "", danceForm: r.danceForm || "",
  startDate: r.startDate ? String(r.startDate).slice(0, 10) : "", endDate: r.endDate ? String(r.endDate).slice(0, 10) : "",
  venue: r.venue || "", city: r.city || "", ticketType: r.isFree ? "Free" : "Paid", price: r.price ?? "",
  bookingMode: r.bookingMode || "", description: r.description || "", organizer: r.organizer || "",
  imageUrl: r.imageUrl || "", linkUrl: r.linkUrl || "", showOnHome: r.showOnHome !== false,
  sortOrder: r.sortOrder ?? 1, isActive: r.isActive !== false,
});

function EventEditor() {
  const call = useCall();
  const navigate = useNavigate();
  const { id } = useParams();
  const isNew = !id || id === "new";
  const [cats, setCats] = React.useState([]);
  const [form, setForm] = React.useState(isNew ? EMPTY_EVENT : null);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const setVal = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  React.useEffect(() => {
    let alive = true;
    call("/admin/content/eventCategories").then((d) => alive && setCats(d.items)).catch((e) => alive && setError(e.message));
    if (!isNew) {
      call("/admin/content/events")
        .then((d) => {
          if (!alive) return;
          const row = d.items.find((x) => String(x.id) === String(id));
          if (row) setForm(fromRow(row)); else setError("Event not found.");
        })
        .catch((e) => alive && setError(e.message));
    }
    return () => { alive = false; };
  }, [call, id, isNew]);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    const text = (v) => (typeof v === "string" ? v.trim() || null : v);
    const free = form.ticketType === "Free";
    const body = {
      title: text(form.title), category: text(form.category), danceForm: text(form.danceForm),
      startDate: form.startDate || null, endDate: form.endDate || null,
      venue: text(form.venue), city: text(form.city),
      isFree: free, price: free || form.price === "" ? null : Number(form.price),
      bookingMode: form.bookingMode || null, description: text(form.description), organizer: text(form.organizer),
      imageUrl: text(form.imageUrl), linkUrl: text(form.linkUrl),
      showOnHome: Boolean(form.showOnHome), sortOrder: Number(form.sortOrder) || 0, isActive: Boolean(form.isActive),
    };
    try {
      if (isNew) await call("/admin/content/events", { method: "POST", body });
      else await call(`/admin/content/events/${id}`, { method: "PUT", body });
      navigate("/admin/events");
    } catch (err) {
      setError(err.message);
      window.scrollTo(0, 0);
    } finally { setBusy(false); }
  };

  const names = cats.map((c) => c.name);
  if (form && form.category && !names.includes(form.category)) names.push(form.category);

  return (
    <>
      <div className="ad-head">
        <div>
          <h1 className="ad-h1">{isNew ? "Add event" : "Edit event"}</h1>
          <p className="ad-sub">Enter the event information below. Save as hidden if you are not ready to publish.</p>
        </div>
        <Link to="/admin/events" className="ad-btn">← Back to events</Link>
      </div>

      {error && <div className="ad-alert" role="alert">{error}</div>}
      {!form && !error && <p className="ad-sub">Loading...</p>}

      {form && (
        <form className="ae-form ad-panel" onSubmit={save}>
          <h2 className="ae-sec">Basic information</h2>
          <div className="ae-grid">
            <label className="ad-field"><span className="ad-label">Event name *</span>
              <input type="text" value={form.title} onChange={set("title")} required maxLength={200} />
            </label>
            <label className="ad-field"><span className="ad-label">Event type *</span>
              <select value={form.category} onChange={set("category")} required>
                <option value="">Choose...</option>
                {names.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
              <small>The list comes from “Event categories”</small>
            </label>
            <label className="ad-field"><span className="ad-label">Dance form</span>
              <input type="text" list="ae-dances" value={form.danceForm} onChange={set("danceForm")} maxLength={60} />
              <datalist id="ae-dances">{DANCES.map((d) => <option key={d} value={d} />)}</datalist>
            </label>
            <label className="ad-field"><span className="ad-label">Organizer</span>
              <input type="text" value={form.organizer} onChange={set("organizer")} maxLength={200} />
            </label>
            <label className="ad-field"><span className="ad-label">Start date *</span>
              <input type="date" value={form.startDate} onChange={set("startDate")} required />
            </label>
            <label className="ad-field"><span className="ad-label">End date</span>
              <input type="date" value={form.endDate} min={form.startDate || undefined} onChange={set("endDate")} />
              <small>Empty = one-day event. It moves to “Past” after this day</small>
            </label>
            <label className="ad-field"><span className="ad-label">Venue *</span>
              <input type="text" value={form.venue} onChange={set("venue")} required maxLength={200} />
            </label>
            <label className="ad-field"><span className="ad-label">City *</span>
              <input type="text" value={form.city} onChange={set("city")} required maxLength={100} />
              <small>Type Online for online events</small>
            </label>
          </div>

          <h2 className="ae-sec">Tickets &amp; registration</h2>
          <label className="ad-check">
            <input type="checkbox" checked={form.ticketType === "Free"} onChange={(e) => setForm((f) => ({ ...f, ticketType: e.target.checked ? "Free" : "Paid", price: e.target.checked ? "" : f.price }))} />
            Free event
          </label>
          {form.ticketType === "Paid" && (
            <label className="ad-field"><span className="ad-label">Ticket price (₹) *</span>
              <input type="number" min={0} max={10000000} value={form.price} onChange={set("price")} required />
              <small>Per person</small>
            </label>
          )}
          <label className="ad-field"><span className="ad-label">Website button</span>
            <select value={form.bookingMode} onChange={set("bookingMode")}>
              {BOOKING_MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
            <small>Book Tickets asks for a ticket count; Register Now does not. Automatic follows the event type</small>
          </label>

          <h2 className="ae-sec">Event content</h2>
          <label className="ad-field"><span className="ad-label">About the event</span>
            <textarea rows={6} value={form.description} onChange={set("description")} maxLength={2000} />
            <small>Shown on the event's page. Press Enter for a new line</small>
          </label>
          <div className="ad-field"><span className="ad-label">Event image</span>
            <ImageField value={form.imageUrl} onChange={setVal("imageUrl")} />
          </div>
          <label className="ad-field"><span className="ad-label">Website link (optional)</span>
            <input type="text" value={form.linkUrl} onChange={set("linkUrl")} maxLength={500} placeholder="https://..." />
          </label>

          <h2 className="ae-sec">Publishing</h2>
          <div className="ae-grid">
            <label className="ad-field"><span className="ad-label">Display order</span>
              <input type="number" min={0} value={form.sortOrder} onChange={set("sortOrder")} />
              <small>Smaller number shows first</small>
            </label>
            <label className="ad-check ae-aligned"><input type="checkbox" checked={form.showOnHome} onChange={set("showOnHome")} /> Show on home page</label>
          </div>
          <label className="ad-check"><input type="checkbox" checked={form.isActive} onChange={set("isActive")} /> Publish event on website</label>

          <div className="ae-actions">
            <Link to="/admin/events" className="ad-btn">Cancel</Link>
            <button className="ad-btn gold" disabled={busy}>{busy ? "Saving..." : isNew ? "Create event" : "Save changes"}</button>
          </div>
        </form>
      )}
    </>
  );
}

/* ---------------- bookings & event requests (created by visitors) ---------------- */

const fmtDateTime = (v) => { try { return new Date(v).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }); } catch { return ""; } };

function Requests({ kind }) {
  const call = useCall();
  const isBook = kind === "bookings";
  const resource = isBook ? "eventBookings" : "eventSubmissions";
  const statuses = isBook ? ["NEW", "CONFIRMED", "CANCELLED"] : ["NEW", "APPROVED", "REJECTED"];
  const [rows, setRows] = React.useState(null);
  const [error, setError] = React.useState("");
  const [info, setInfo] = React.useState("");

  const load = React.useCallback(() => {
    setError("");
    return call(`/admin/content/${resource}`).then((d) => setRows(d.items)).catch((e) => setError(e.message));
  }, [call, resource]);
  React.useEffect(() => { setRows(null); setInfo(""); load(); }, [load]);

  const setStatus = async (row, status) => {
    try { await call(`/admin/content/${resource}/${row.id}`, { method: "PUT", body: { status } }); await load(); }
    catch (e) { setError(e.message); }
  };
  const remove = async (row) => {
    if (!window.confirm("Delete this entry? This cannot be undone.")) return;
    try { await call(`/admin/content/${resource}/${row.id}`, { method: "DELETE" }); await load(); }
    catch (e) { setError(e.message); }
  };
  const makeEvent = async (row) => {
    setInfo(""); setError("");
    try {
      await call(`/admin/event-submissions/${row.id}/approve`, { method: "POST" });
      setInfo("A hidden draft was created in Events management. Open it, add a picture and switch it on to publish.");
      await load();
    } catch (e) { setError(e.message); }
  };

  const StatusSelect = ({ row }) => (
    <select value={row.status} onChange={(e) => setStatus(row, e.target.value)} aria-label="Status">
      {statuses.map((x) => <option key={x} value={x}>{x[0] + x.slice(1).toLowerCase()}</option>)}
    </select>
  );

  return (
    <>
      <h1 className="ad-h1">{isBook ? "Bookings & registrations" : "Event requests"}</h1>
      <p className="ad-sub">
        {isBook
          ? "Ticket requests and registrations made on the Events page. Contact the person, then mark it Confirmed or Cancelled."
          : "Events sent from the 'Organize an Event' form. Use 'Create event' to make a hidden draft in Events management."}
      </p>
      {error && <div className="ad-alert">{error}</div>}
      {info && <div className="ad-ok">{info}</div>}
      {rows === null && !error && <p className="ad-sub">Loading...</p>}
      {rows && rows.length === 0 && <div className="ad-empty">Nothing here yet.</div>}
      {rows && rows.length > 0 && (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>Received</th>
                <th>{isBook ? "Event" : "Event details"}</th>
                <th>{isBook ? "Person" : "Organizer"}</th>
                {isBook && <th>Seats</th>}
                {isBook && <th>Payment</th>}
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{fmtDateTime(r.createdAt)}</td>
                  {isBook ? (
                    <td>
                      <strong>{r.event?.title || "(deleted event)"}</strong>
                      <div className="ad-subtext">{r.kind === "BOOKING" ? "Ticket request" : "Registration"}</div>
                      {r.note && <div className="ad-subtext">“{r.note}”</div>}
                    </td>
                  ) : (
                    <td>
                      {r.imageUrl && <img className="ad-thumb" src={r.imageUrl} alt="" style={{ float: "right", marginLeft: 10 }} />}
                      <strong>{r.title}</strong>
                      <div className="ad-subtext">{r.eventType}{r.danceForm ? ` · ${r.danceForm}` : ""}</div>
                      <div className="ad-subtext">{String(r.startDate).slice(0, 10)}{r.endDate && String(r.endDate).slice(0, 10) !== String(r.startDate).slice(0, 10) ? ` to ${String(r.endDate).slice(0, 10)}` : ""} · {r.venue}, {r.city}</div>
                      <div className="ad-subtext">{r.isFree ? "Free" : r.price != null ? `₹ ${Number(r.price).toLocaleString("en-IN")}` : "Price not given"}</div>
                      {r.description && <div className="ad-subtext">{r.description}</div>}
                    </td>
                  )}
                  <td>
                    <strong>{isBook ? r.name : r.organizerName}</strong>
                    <div className="ad-subtext">{r.email}</div>
                    {r.phone && <div className="ad-subtext">{r.phone}</div>}
                  </td>
                  {isBook && <td>{r.seats}</td>}
                  {isBook && (
                    <td>
                      {r.paymentStatus === "PAID" ? <strong>Paid</strong> : r.paymentStatus === "PENDING" ? "Not paid yet" : r.paymentStatus === "FAILED" ? "Failed" : "-"}
                      {r.amount != null && <div className="ad-subtext">₹ {Number(r.amount).toLocaleString("en-IN")}</div>}
                      {r.razorpayPaymentId && <div className="ad-subtext">{r.razorpayPaymentId}</div>}
                    </td>
                  )}
                  <td><StatusSelect row={r} /></td>
                  <td className="ad-row-actions">
                    {!isBook && r.status !== "APPROVED" && (
                      <button type="button" className="ad-btn small" onClick={() => makeEvent(r)}>Create event</button>
                    )}
                    <button type="button" className="ad-btn small danger" onClick={() => remove(r)}>Delete</button>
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

/* ---------------- email management ---------------- */

function EmailManagement() {
  const [form, setForm] = React.useState({
    host: "", port: "587", security: "STARTTLS", username: "",
    password: "", fromEmail: "", fromName: "Nrityadhara",
  });
  const [notice, setNotice] = React.useState("");
  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  return (
    <section className="ad-email-page">
      <h1 className="ad-h1">Email Management</h1>
      <p className="ad-sub">Configure your SMTP provider and manage the emails sent to customers.</p>

      <section className="ad-email-panel">
        <div className="ad-email-panel-heading">
          <h2>SMTP server settings</h2>
          <p>Enter the SMTP details provided by your email service. Credentials will be securely stored by the backend when the settings API is connected.</p>
        </div>

        <div className="ad-email-grid">
          <label className="ad-email-field">
            <span>SMTP host <b>*</b></span>
            <input type="text" value={form.host} onChange={update("host")} placeholder="smtp.example.com" autoComplete="off" />
          </label>

          <label className="ad-email-field">
            <span>SMTP port <b>*</b></span>
            <input type="number" min="1" max="65535" value={form.port} onChange={update("port")} placeholder="587" />
          </label>

          <label className="ad-email-field">
            <span>Security</span>
            <select value={form.security} onChange={update("security")}>
              <option value="STARTTLS">STARTTLS</option>
              <option value="SSL">SSL/TLS</option>
              <option value="NONE">None</option>
            </select>
          </label>

          <label className="ad-email-field">
            <span>SMTP username <b>*</b></span>
            <input type="text" value={form.username} onChange={update("username")} autoComplete="off" placeholder="SMTP username" />
          </label>

          <label className="ad-email-field">
            <span>SMTP password / key <b>*</b></span>
            <input type="password" value={form.password} onChange={update("password")} autoComplete="new-password" placeholder="SMTP password or API key" />
          </label>

          <label className="ad-email-field">
            <span>Sender email <b>*</b></span>
            <input type="email" value={form.fromEmail} onChange={update("fromEmail")} placeholder="noreply@yourdomain.com" />
          </label>

          <label className="ad-email-field">
            <span>Sender name</span>
            <input type="text" value={form.fromName} onChange={update("fromName")} placeholder="Nrityadhara" />
          </label>
        </div>

        <div className="ad-email-actions">
          <button type="button" className="ad-btn" onClick={() => setNotice("SMTP connection testing will be enabled after the secure backend settings API is implemented.")}>Test connection</button>
          <button type="button" className="ad-btn gold" onClick={() => setNotice("The form layout is ready. Secure backend storage and SMTP connection are the next implementation step.")}>Save SMTP settings</button>
        </div>
        {notice && <div className="ad-alert" role="status">{notice}</div>}
      </section>

      <section className="ad-email-panel">
        <div className="ad-email-panel-heading">
          <h2>Customer email templates</h2>
          
        </div>
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th>Template</th><th>Trigger</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td>Customer welcome</td><td>After customer registration</td><td>Not configured</td></tr>
              <tr><td>Event registration</td><td>After event registration</td><td>Not configured</td></tr>
              <tr><td>Ticket booking</td><td>After ticket booking</td><td>Not configured</td></tr>
              <tr><td>Payment confirmation</td><td>After successful payment</td><td>Not configured</td></tr>
              <tr><td>Order confirmation</td><td>After successful purchase</td><td>Not configured</td></tr>
              <tr><td>Password reset</td><td>After password reset request</td><td>Not configured</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}

/* ---------------- entry ---------------- */

export default function AdminApp() {
  const { user, loading } = useAuth();
  if (loading) return <div className="ad-login-page"><p className="ad-sub">Loading...</p></div>;
  if (!user || user.role !== "ADMIN") return <AdminLogin />;

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        {SECTIONS.map((s) => (
          <Route key={s.path} path={s.path} element={<><Manager key={s.path} cfg={s} />{s.path === "banners" && <HeroSizePanel />}</>} />
        ))}
        {[...SECTIONS, ...MARKET_CONFIGS, EVENT_CATEGORY_CONFIG, ARTIST_CONFIG, VIDEO_CONFIG, ARTICLE_CONFIG, PHOTO_CONFIG].flatMap((c) => [
          <Route key={`${c.path}-new`} path={`${c.path}/new`} element={<><ItemPage key={`${c.path}-new`} cfg={c} />{c.path === "banners" && <HeroSizePanel />}</>} />,
          <Route key={`${c.path}-edit`} path={`${c.path}/:id`} element={<><ItemPage key={`${c.path}-edit`} cfg={c} />{c.path === "banners" && <HeroSizePanel />}</>} />,
        ])}
        <Route path="events" element={<Manager key="events-module" cfg={EVENT_CONFIG} />} />
        <Route path="events/new" element={<EventEditor />} />
        <Route path="events/:id" element={<EventEditor />} />
        <Route path="artists" element={<Manager key="artists" cfg={ARTIST_CONFIG} />} />
        <Route path="artist-requests" element={<ArtistRequests />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="videos" element={<Manager key="videos" cfg={VIDEO_CONFIG} />} />
        <Route path="articles" element={<Manager key="articles" cfg={ARTICLE_CONFIG} />} />
        <Route path="photos" element={<Manager key="photos" cfg={PHOTO_CONFIG} />} />
        <Route path="event-categories" element={<Manager key="event-categories" cfg={EVENT_CATEGORY_CONFIG} />} />
        <Route path="event-bookings" element={<Requests key="bookings" kind="bookings" />} />
        <Route path="event-requests" element={<Requests key="requests" kind="submissions" />} />
        <Route path="website-settings" element={<WebsiteSettings />} />
        <Route path="email-management" element={<EmailManagement />} />
        <Route path="account-menu" element={<AccountMenuManager />} />
        <Route path="account-menu/new" element={<AccountMenuForm />} />
        <Route path="account-menu/:id" element={<AccountMenuForm />} />
        <Route path="home-layout" element={<HomeLayoutManager />} />
        <Route path="home-layout/marketplace" element={<MarketBannerEditor />} />
        <Route path="home-layout/new/:type" element={<HomeSectionForm />} />
        <Route path="home-layout/:id" element={<HomeSectionForm />} />
        <Route path="menu" element={<MenuManager />} />
        <Route path="menu/new" element={<MenuItemForm />} />
        <Route path="menu/new/:parentId" element={<MenuItemForm />} />
        <Route path="menu/:id" element={<MenuItemForm />} />
        {MARKET_CONFIGS.map((m) => (
          <Route key={m.path} path={m.path} element={<Manager key={m.path} cfg={m} />} />
        ))}
        <Route path="vendor-accounts" element={<VendorAccounts />} />
        <Route path="headings" element={<Headings />} />
        <Route path="*" element={<Dashboard />} />
      </Route>
    </Routes>
  );
}