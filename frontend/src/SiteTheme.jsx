import React from "react";
import { api } from "./api";

/* ------------------------------------------------------------------
   Site-wide look (edited in Admin > Website settings):
   colours, logo, favicon, logo and banner sizes, fonts, corner style and card shadow.
   Colours become CSS variables (--site-primary ...). Everything else is written as a
   small stylesheet that only contains what the admin changed, so nothing changes
   until a value is saved. The admin panel itself is never restyled.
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

/* whole numbers, in pixels. Empty = the built-in size. */
export const THEME_NUMBERS = [
  { key: "logo_height", label: "Header logo height", min: 24, max: 160, def: 58, help: "Small pictures are scaled up to this height" },
  { key: "logo_max_width", label: "Header logo maximum width", min: 60, max: 400, def: 170, help: "Wide logos stop at this width" },
  { key: "footer_logo_height", label: "Footer and login page logo height", min: 30, max: 220, def: 90, help: "" },
  { key: "hero_height", label: "Home banner height (computer)", min: 180, max: 900, def: 450, help: "" },
  { key: "hero_height_mobile", label: "Home banner height (phone)", min: 140, max: 600, def: 260, help: "" },
  { key: "hero_max_width", label: "Home banner width (computer)", min: 400, max: 2400, def: 1400, help: "" },
];

export const FONT_HEADING = ["Playfair Display", "Cormorant Garamond", "Lora", "Merriweather", "Cinzel", "Poppins", "Nunito", "Lato"];
export const FONT_BODY = ["Inter", "Poppins", "Nunito", "Lato", "Open Sans", "Merriweather"];

/* options are [value, label]. Empty = the built-in look. */
export const THEME_CHOICES = [
  { key: "hero_fit", label: "Banner picture fit", help: "How the banner picture fills its box", options: [["fill", "Stretch to fill (as now)"], ["cover", "Cover (crop the edges)"], ["contain", "Contain (show the whole picture)"]] },
  { key: "hero_position", label: "Banner picture focus", help: "Which part stays visible when the picture is cropped", options: [["center", "Centre"], ["top", "Top"], ["bottom", "Bottom"]] },
  { key: "font_heading", label: "Heading font", help: "Titles and headings", options: FONT_HEADING.map((f) => [f, f]) },
  { key: "font_body", label: "Body font", help: "Text, buttons and forms", options: FONT_BODY.map((f) => [f, f]) },
  { key: "corner_style", label: "Corner style", help: "Buttons, cards and form fields", options: [["sharp", "Sharp"], ["small", "Slightly rounded"], ["medium", "Rounded"], ["large", "Very rounded"]] },
  { key: "card_shadow", label: "Card shadow", help: "Depth of cards", options: [["none", "No shadow"], ["soft", "Soft"], ["strong", "Strong"]] },
];

/* one-click looks: they set colours, fonts, corners and shadow. Logo, favicon and sizes are kept. */
export const PRESET_KEYS = [
  "color_primary", "color_secondary", "color_secondary_light", "color_background", "color_card", "color_text", "color_line",
  "font_heading", "font_body", "corner_style", "card_shadow",
];
export const THEME_PRESETS = [
  { name: "Classic teal and gold", note: "The original look", values: {}, swatch: ["#064b4b", "#c9aa65", "#fffaf1"] },
  { name: "Royal indigo", note: "Deep blue with gold", swatch: ["#1f2a5a", "#c9a54b", "#f8f7fc"],
    values: { color_primary: "#1f2a5a", color_secondary: "#c9a54b", color_secondary_light: "#ecd48a", color_background: "#f8f7fc", color_card: "#ffffff", color_text: "#222233", color_line: "#d9d6ea", font_heading: "Playfair Display", font_body: "Inter", corner_style: "small" } },
  { name: "Forest and gold", note: "Green, calm and traditional", swatch: ["#1d4d2b", "#c9a54b", "#f7f6ee"],
    values: { color_primary: "#1d4d2b", color_secondary: "#c9a54b", color_secondary_light: "#efd98c", color_background: "#f7f6ee", color_card: "#fffdf6", color_text: "#26302a", color_line: "#ddd8bd", font_heading: "Cormorant Garamond", font_body: "Lato", corner_style: "medium" } },
  { name: "Peacock blue", note: "Blue with warm amber", swatch: ["#0b4f6c", "#e0a63b", "#f3f8fa"],
    values: { color_primary: "#0b4f6c", color_secondary: "#e0a63b", color_secondary_light: "#f4cf7d", color_background: "#f3f8fa", color_card: "#ffffff", color_text: "#1d2a33", color_line: "#cfdde4", font_heading: "Lora", font_body: "Nunito", corner_style: "large" } },
  { name: "Midnight", note: "Dark header, sharp and bold", swatch: ["#1b1f2a", "#d4af37", "#f6f5f2"],
    values: { color_primary: "#1b1f2a", color_secondary: "#d4af37", color_secondary_light: "#f0d77a", color_background: "#f6f5f2", color_card: "#ffffff", color_text: "#20212a", color_line: "#dcd8cb", font_heading: "Cinzel", font_body: "Open Sans", corner_style: "sharp", card_shadow: "soft" } },
  { name: "Maroon and cream", note: "Deep wine red with warm gold", swatch: ["#6b1f2e", "#d99a3e", "#fbf6eb"],
    values: { color_primary: "#6b1f2e", color_secondary: "#d99a3e", color_secondary_light: "#f0c878", color_background: "#fbf6eb", color_card: "#ffffff", color_text: "#2b1a1e", color_line: "#e6d9c3", font_heading: "Cormorant Garamond", font_body: "Lato", corner_style: "medium" } },
];

export const THEME_KEYS = [
  ...THEME_COLORS.map((c) => c.key),
  "site_logo_url", "site_favicon_url",
  ...THEME_NUMBERS.map((n) => n.key),
  ...THEME_CHOICES.map((c) => c.key),
];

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

/* ---- fonts (Google Fonts, only the ones picked) ---- */
export function ensureFonts(settings = {}) {
  if (typeof document === "undefined") return;
  const names = [settings.font_heading, settings.font_body].filter((n, i, a) => n && [...FONT_HEADING, ...FONT_BODY].includes(n) && a.indexOf(n) === i);
  let link = document.getElementById("cdp-fonts");
  if (!names.length) { if (link) link.remove(); return; }
  const href = "https://fonts.googleapis.com/css2?" + names.map((n) => `family=${n.replace(/ /g, "+")}:wght@400;500;600;700`).join("&") + "&display=swap";
  if (!link) { link = document.createElement("link"); link.id = "cdp-fonts"; link.rel = "stylesheet"; document.head.appendChild(link); }
  if (link.getAttribute("href") !== href) link.setAttribute("href", href);
}

/* ---- the stylesheet for sizes, fonts, corners and shadow ---- */
const OUT_OF_ADMIN = ":not(.ad-shell):not(.ad-shell *)";
const NOT_ROUND = ':not([class*="chip"]):not([class*="pill"]):not([class*="dot"]):not([class*="avatar"]):not([class*="badge"]):not([class*="icon"])';
const RADIUS = { sharp: 0, small: 6, medium: 14, large: 24 };
const SHADOW = { none: "none", soft: "0 6px 18px rgba(0,0,0,.08)", strong: "0 12px 32px rgba(0,0,0,.22)" };

function whole(settings, key) {
  const spec = THEME_NUMBERS.find((n) => n.key === key);
  const n = Number(settings[key]);
  return settings[key] !== "" && settings[key] != null && Number.isInteger(n) && n >= spec.min && n <= spec.max ? n : null;
}
const pick = (settings, key) => {
  const spec = THEME_CHOICES.find((c) => c.key === key);
  return spec.options.some(([v]) => v === settings[key]) ? settings[key] : null;
};

export function buildExtraCss(settings = {}) {
  const css = [];
  const lh = whole(settings, "logo_height"), lw = whole(settings, "logo_max_width"), fh = whole(settings, "footer_logo_height");
  if (lh || lw) {
    css.push(`header .nav-logo{flex:0 0 auto!important}`);
    css.push(`header .site-logo-img{${lh ? `height:${lh}px!important;max-height:none!important;width:auto!important;` : ""}max-width:${lw || Math.max(170, (lh || 58) * 4)}px!important}`);
  }
  if (fh) css.push(`.footer-logo .site-logo-img,.lg-side .site-logo-img{height:${fh}px!important;max-height:none!important;width:auto!important;max-width:min(100%,${fh * 4}px)!important}`);

  const hh = whole(settings, "hero_height"), hm = whole(settings, "hero_height_mobile");
  if (hh) css.push(`@media (min-width:701px){.hero-banner{height:${hh}px!important}}`);
  if (hm) css.push(`@media (max-width:700px){.hero-banner{height:${hm}px!important}}`);
  const hw = whole(settings, "hero_max_width");
  if (hw) css.push(`@media (min-width:701px){.hero-banner{max-width:${hw}px!important;margin-left:auto!important;margin-right:auto!important}}`);
  const fit = pick(settings, "hero_fit"), pos = pick(settings, "hero_position");
  if (fit || pos) css.push(`.hero-banner-image{${fit ? `object-fit:${fit}!important;` : ""}${pos ? `object-position:${pos}!important` : ""}}`);

  const fHead = FONT_HEADING.includes(settings.font_heading) ? settings.font_heading : null;
  const fBody = FONT_BODY.includes(settings.font_body) ? settings.font_body : null;
  const HEADINGS = 'h1,h2,h3,h4,h5,h6,[class*="title"],[class*="heading"]';
  if (fBody) css.push(`html body *:not(${HEADINGS})${OUT_OF_ADMIN}{font-family:'${fBody}',system-ui,sans-serif!important}`);
  if (fHead) css.push(`html body :is(${HEADINGS})${OUT_OF_ADMIN}{font-family:'${fHead}',Georgia,serif!important}`);

  const corner = pick(settings, "corner_style");
  if (corner) css.push(`html body :is(button,input,select,textarea,[class*="card"],[class*="btn"],[class*="button"],[class*="panel"],[class*="box"])${NOT_ROUND}${OUT_OF_ADMIN}{border-radius:${RADIUS[corner]}px!important}`);
  const shadow = pick(settings, "card_shadow");
  if (shadow) css.push(`html body :is([class*="card"])${OUT_OF_ADMIN}{box-shadow:${SHADOW[shadow]}!important}`);
  return css.join("\n");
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

  ensureFonts(settings);
  let style = document.getElementById("cdp-theme-extra");
  const css = buildExtraCss(settings);
  if (!css) { if (style) style.remove(); return; }
  if (!style) { style = document.createElement("style"); style.id = "cdp-theme-extra"; document.head.appendChild(style); }
  style.textContent = css;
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
