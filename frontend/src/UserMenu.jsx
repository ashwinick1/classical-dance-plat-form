import React from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { UserRound, ChevronDown, LayoutDashboard, ShoppingBag, Heart, Store, LogOut } from "lucide-react";
import { useAuth } from "./AuthContext";
import "./UserMenu.css";

/** The icon opens My Account. The name and arrow open a list: My Account, My Orders / Products, My Wishlist, Vendor dashboard (vendors only), Log out.
 *  The list is drawn on the page itself (not inside the header), so the header's own styles cannot bend it out of shape. */
export default function UserMenu({ btnClass = "", iconClass = "", textClass = "", iconSize = 20, onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = React.useState(false);
  const [pos, setPos] = React.useState({ top: 0, right: 8 });
  const toggleRef = React.useRef(null);
  const menuRef = React.useRef(null);

  const place = React.useCallback(() => {
    const el = toggleRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos({ top: Math.round(r.bottom + 12), right: Math.max(8, Math.round(window.innerWidth - r.right - 8)) });
  }, []);

  React.useEffect(() => {
    if (!open) return undefined;
    place();
    const away = (e) => {
      if (menuRef.current && menuRef.current.contains(e.target)) return;
      if (toggleRef.current && toggleRef.current.contains(e.target)) return;
      setOpen(false);
    };
    const esc = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, place]);

  if (!user) return null;
  const first = (user.name || "User").trim().split(/\s+/)[0];
  const go = () => { setOpen(false); if (onNavigate) onNavigate(); };
  const name = textClass ? <span className={textClass}>{first}</span> : first;

  const menu = open && createPortal(
    <div
      ref={menuRef}
      className="um-menu"
      role="menu"
      style={{ position: "fixed", top: pos.top, right: pos.right, display: "grid", gridTemplateColumns: "minmax(0, 1fr)", width: 250, maxWidth: "calc(100vw - 16px)", zIndex: 5000 }}
    >
      <Link role="menuitem" to="/account" onClick={go}><LayoutDashboard size={17} /> My Account</Link>
      <Link role="menuitem" to="/account/orders" onClick={go}><ShoppingBag size={17} /> My Orders / Products</Link>
      <Link role="menuitem" to="/wishlist" onClick={go}><Heart size={17} /> My Wishlist</Link>
      {user.role === "VENDOR" && <Link role="menuitem" to="/dashboard" onClick={go}><Store size={17} /> Vendor dashboard</Link>}
      <button type="button" role="menuitem" onClick={() => { go(); logout(); navigate("/"); }}><LogOut size={17} /> Log out</button>
    </div>,
    document.body
  );

  return (
    <div className="um-wrap">
      <div className={`um-trigger ${btnClass}`}>
        <Link to="/account" className="um-iconlink" aria-label="My Account" title="My Account" onClick={go}>
          <span className={iconClass}><UserRound size={iconSize} /></span>
        </Link>
        <button type="button" ref={toggleRef} className="um-toggle" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {name}
          <ChevronDown size={16} className={`um-chev${open ? " up" : ""}`} aria-hidden="true" />
        </button>
      </div>
      {menu}
    </div>
  );
}
