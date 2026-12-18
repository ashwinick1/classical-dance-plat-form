import React from "react";
import { api } from "./api";

/* ------------------------------------------------------------------
   Site-wide look: colours, logo and favicon (edited in Admin > Website settings).
   Colours are applied as CSS variables (--site-primary ...). The stylesheets use
   them with the original colour as the fallback, so nothing changes until the
   admin saves a different colour.
------------------------------------------------------------------- */

export const THEME_COLORS = [
  { key: "color_primary", label: "Primary colour", def: "#064b4b", help: "Header bar, main buttons, headings, footer" },
  { key: "color_secondary", label: "Secondary (gold) colour", def: "#c9aa65", help: "Highlights, borders, icons and badges" },
  { key: "color_secondary_light", label: "Light gold", def: "#f2d27d", help: "Gold buttons and accents on dark backgrounds" },
  { key: "color_background", label: "Page background", def: "#fffaf1", help: "Cream page background" },
  { key: "color_card", label: "Card background", def: "#fffaf2", help: "Cards and panels" },
  { key: "color_text", label: "Text colour", def: "#282522", help: "Body text" },
  { key: "color_line", label: "Border colour", def: "#e3d3b4", help: "Lines and card borders" },
];

export const THEME_KEYS = [...THEME_COLORS.map((c) => c.key), "site_logo_url", "site_favicon_url"];

const CSS_VARS = [
  "--site-primary", "--site-primary-dark", "--site-primary-mid", "--site-secondary", "--site-secondary-light",
  "--site-background", "--site-card", "--site-text", "--site-line",
];
const CACHE_KEY = "cdp_theme";
export const HEX = /^#[0-9a-fA-F]{6}$/;

/* ---- colour helpers ---- */
const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb) => "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => { const x = toRgb(a), y = toRgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
const luminance = (hex) => {
  const [r, g, b] = toRgb(hex).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** WCAG contrast ratio (4.5 or more is comfortable for body text) */
export function contrastRatio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export function applyTheme(settings = {}) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  CSS_VARS.forEach((v) => root.style.removeProperty(v));

  const ok = (k) => (HEX.test(settings[k] || "") ? settings[k] : null);
  const set = (name, value) => value && root.style.setProperty(name, value);

  const primary = ok("color_primary");
  set("--site-primary", primary);
  if (primary) { // darker and lighter shades follow the primary colour automatically
    set("--site-primary-dark", mix(primary, "#000000", 0.2));
    set("--site-primary-mid", mix(primary, "#ffffff", 0.12));
  }
  set("--site-secondary", ok("color_secondary"));
  set("--site-secondary-light", ok("color_secondary_light"));
  set("--site-background", ok("color_background"));
  set("--site-card", ok("color_card"));
  set("--site-text", ok("color_text"));
  set("--site-line", ok("color_line"));

  const icon = settings.site_favicon_url;
  if (icon) {
    let link = document.querySelector("link[rel='icon']");
    if (!link) { link = document.createElement("link"); link.rel = "icon"; document.head.appendChild(link); }
    link.href = icon;
  }
}

const readCache = () => { try { return JSON.parse(localStorage.getItem(CACHE_KEY) || "{}"); } catch { return {}; } };
const writeCache = (s) => { try { localStorage.setItem(CACHE_KEY, JSON.stringify(s)); } catch { /* storage unavailable */ } };

// apply the last known theme before the first paint, so there is no colour flash
applyTheme(readCache());

const Ctx = React.createContext({ settings: {}, logoUrl: "", update: () => {} });

export function SiteThemeProvider({ children }) {
  const [settings, setSettings] = React.useState(readCache);

  const update = React.useCallback((next) => { setSettings(next); writeCache(next); applyTheme(next); }, []);

  React.useEffect(() => {
    let off = false;
    api("/content/site")
      .then((d) => { if (!off) update(d.settings || {}); })
      .catch(() => { /* backend down: keep the cached / default look */ });
    return () => { off = true; };
  }, [update]);

  const value = React.useMemo(() => ({ settings, logoUrl: settings.site_logo_url || "", update }), [settings, update]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSiteTheme = () => React.useContext(Ctx);

/** The logo picture if the admin set one, otherwise the dashed placeholder box. */
export function SiteLogo({ as: Tag = "span" }) {
  const { logoUrl } = useSiteTheme();
  if (logoUrl) return <img className="site-logo-img" src={logoUrl} alt="Logo" />;
  return <Tag className="logo-placeholder">LOGO<br />PLACEHOLDER</Tag>;
}
