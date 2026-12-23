import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { api } from "./api";
import { useAuth } from "./AuthContext";
import { DANCE_FORMS } from "./danceFormsData";
import "./SiteMenu.css";

/* ------------------------------------------------------------------
   The header menu. The admin edits it in Admin > Menu.
   Until a menu is saved there, the built-in menu below is shown, so the website
   never ends up without navigation.
   showFor: all = everyone, guest = logged-out visitors, member = logged-in people,
            vendor = vendors, admin = admins.
------------------------------------------------------------------- */

export const SHOW_FOR = [
  ["all", "Everyone"],
  ["guest", "Visitors who are not logged in"],
  ["member", "Logged-in people"],
  ["vendor", "Vendors only"],
  ["admin", "Admins only"],
];

export const PAGE_LINKS = [
  ["/", "Home"],
  ["/dance-forms", "Dance Forms"],
  ["/events", "Events"],
  ["/artists", "Artists"],
  ["/academies", "Academies"],
  ["/marketplace", "Marketplace"],
  ["/#learn", "Knowledge Centre"],
  ["/login", "Login / Register"],
  ["/join-artist", "Join as an Artist"],
  ["/dashboard", "Vendor dashboard"],
];

/* the built-in menu (also used by "Load the default menu" in the admin) */
export const DEFAULT_MENU_TREE = [
  { label: "Home", url: "/", showFor: "all" },
  { label: "Dance Forms", url: "/dance-forms", showFor: "all", children: DANCE_FORMS.map((d) => ({ label: d.name, url: `/dance-forms/${d.slug}`, showFor: "all" })) },
  { label: "Events", url: "/events", showFor: "all" },
  { label: "Artists", url: "/artists", showFor: "all" },
  { label: "Academies", url: "/academies", showFor: "all" },
  { label: "Marketplace", url: "/marketplace", showFor: "all" },
  { label: "Knowledge Centre", url: "/#learn", showFor: "all" },
  { label: "Admin Panel", url: "/admin", showFor: "admin" },
  { label: "My dashboard", url: "/dashboard", showFor: "vendor" },
];

const DEFAULT_FLAT = (() => {
  const out = [];
  let id = 0;
  DEFAULT_MENU_TREE.forEach((t) => {
    const pid = ++id;
    out.push({ id: pid, label: t.label, url: t.url, parentId: null, showFor: t.showFor, newTab: false });
    (t.children || []).forEach((c) => out.push({ id: ++id, label: c.label, url: c.url, parentId: pid, showFor: c.showFor, newTab: false }));
  });
  return out;
})();

/* ---- loading: the last known menu is shown at once, then refreshed ---- */
const CACHE_KEY = "cdp_menu";
const readCache = () => { try { const v = JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); return Array.isArray(v) ? v : null; } catch { return null; } };
const writeCache = (v) => { try { localStorage.setItem(CACHE_KEY, JSON.stringify(v)); } catch { /* storage unavailable */ } };

let current = readCache();
const listeners = new Set();
let started = false;

function refresh() {
  api("/content/menu")
    .then((d) => {
      const items = Array.isArray(d.items) ? d.items : [];
      current = items.length ? items : null; // nothing saved yet: use the built-in menu
      writeCache(current);
      listeners.forEach((f) => f());
    })
    .catch(() => { /* backend down: keep what we have */ });
}

export function useMenuItems() {
  const [, tick] = React.useReducer((n) => n + 1, 0);
  React.useEffect(() => {
    listeners.add(tick);
    if (!started) { started = true; refresh(); }
    return () => listeners.delete(tick);
  }, []);
  return current || DEFAULT_FLAT;
}

/* ---- helpers ---- */
const safeUrl = (u) => typeof u === "string" && ((u.startsWith("/") && !u.startsWith("//")) || /^https?:\/\/\S+$/i.test(u));

const allowed = (item, user) => {
  switch (item.showFor) {
    case "guest": return !user;
    case "member": return !!user;
    case "vendor": return user?.role === "VENDOR";
    case "admin": return user?.role === "ADMIN";
    default: return true;
  }
};

/** Top-level items with their dropdown items, for the current visitor. */
export function buildMenu(items, user) {
  const ok = items.filter((i) => safeUrl(i.url) && allowed(i, user));
  return ok
    .filter((i) => !i.parentId)
    .map((i) => ({ ...i, children: ok.filter((c) => c.parentId === i.id) }));
}

const matches = (url, pathname) => {
  const u = url.split("#")[0];
  if (!u || u.startsWith("http")) return false;
  if (u === "/") return pathname === "/" && !url.includes("#");
  return pathname === u || pathname.startsWith(u + "/");
};

function ItemLink({ item, active, caret, size, onNavigate, className }) {
  const cls = [className, active ? "active" : ""].filter(Boolean).join(" ") || undefined;
  const body = <>{item.label}{caret && <ChevronDown size={size} />}</>;
  const external = /^https?:\/\//i.test(item.url);
  if (external || item.url.includes("#")) {
    const extra = item.newTab || external ? { target: "_blank", rel: "noopener noreferrer" } : {};
    // an address on this site with # (like /#learn) opens in the same tab
    if (!external) delete extra.target, delete extra.rel;
    return <a href={item.url} className={cls} onClick={onNavigate} {...extra}>{body}</a>;
  }
  return <Link to={item.url} className={cls} onClick={onNavigate} {...(item.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{body}</Link>;
}

/**
 * The menu links. variant "home" is for the home page header, "page" for the other pages' header.
 * Put it inside the header's links container.
 */
export function MenuLinks({ variant = "home", onNavigate }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const items = useMenuItems();
  const tree = buildMenu(items, user);
  const page = variant === "page";
  const size = page ? 14 : 13;

  return (
    <>
      {tree.map((item) => {
        const hasKids = item.children.length > 0;
        const active = matches(item.url, pathname) || item.children.some((c) => matches(c.url, pathname));
        if (!hasKids) return <ItemLink key={item.id} item={item} active={active} size={size} onNavigate={onNavigate} />;
        return (
          <div className={page ? "ev-dropdown" : "sm-dd"} key={item.id}>
            <ItemLink item={item} active={active} caret size={size} onNavigate={onNavigate} />
            <div className={page ? "ev-dropdown-menu" : "sm-dd-menu"}>
              {item.children.map((c) => (
                <ItemLink key={c.id} item={c} active={matches(c.url, pathname)} size={size} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
}
