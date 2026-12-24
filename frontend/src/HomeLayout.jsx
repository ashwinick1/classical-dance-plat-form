import React from "react";
import { Link } from "react-router-dom";
import { api } from "./api";
import "./HomeLayout.css";

/* The home page sections the admin can reorder, hide or show (key, name, where to edit the content). */
export const BUILTIN_SECTIONS = [
  ["hero", "Home banner", "/admin/banners"],
  ["quick_links", "Quick links", "/admin/quick-links"],
  ["marketplace", "Marketplace", "/admin/home-layout/marketplace"],
  ["dance_forms", "Dance forms", "/admin/dance-forms"],
  ["events", "Upcoming events", "/admin/events"],
  ["community", "Community points", "/admin/community"],
  ["learn", "Learn & Explore", "/admin/learn"],
];

export const SECTION_TYPES = [
  ["BANNER", "Banner", "A picture with a heading, text and up to two buttons on top."],
  ["TEXT", "Text", "A heading, some text and up to two buttons."],
  ["IMAGE_TEXT", "Image with text", "A picture on one side and text and a button on the other."],
  ["VIDEO", "Video", "A heading and a YouTube, Vimeo or .mp4 video."],
];

let cache = null;

/* null while loading; [] means "use the built-in order". */
export function useHomeLayout() {
  const [items, setItems] = React.useState(cache);
  React.useEffect(() => {
    let alive = true;
    api("/content/home-layout")
      .then((d) => { cache = d.items || []; if (alive) setItems(cache); })
      .catch(() => { if (alive) setItems(cache || []); });
    return () => { alive = false; };
  }, []);
  return items;
}

export function layoutOrder(items) {
  if (items && items.length) return items;
  return BUILTIN_SECTIONS.map(([key]) => ({ id: `b-${key}`, type: "BUILTIN", builtinKey: key }));
}

const isInternal = (u) => typeof u === "string" && u.startsWith("/") && !u.startsWith("//");

export function HlButton({ text, url, kind }) {
  if (!text || !url) return null;
  const cls = `hl-btn ${kind}`;
  return isInternal(url)
    ? <Link className={cls} to={url}>{text}</Link>
    : <a className={cls} href={url} target="_blank" rel="noopener noreferrer">{text}</a>;
}

function embed(url) {
  const u = String(url || "").trim();
  let m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (m) return { kind: "iframe", src: `https://www.youtube.com/embed/${m[1]}?rel=0` };
  m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (m) return { kind: "iframe", src: `https://player.vimeo.com/video/${m[1]}` };
  if (/^https?:\/\/\S+\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(u)) return { kind: "file", src: u };
  return null;
}

const paragraphs = (t) => String(t || "").split(/\n\s*\n/).filter((p) => p.trim());

export function CustomSection({ s }) {
  const theme = s.theme || "light";
  const align = s.align || "left";
  const dark = theme === "teal" || theme === "dark";

  if (s.type === "BANNER") {
    return (
      <section
        className={`hl-banner hl-a-${align} ${dark ? "hl-on-dark" : "hl-on-light"}`}
        style={{ minHeight: `${Math.min(Math.max(Number(s.height) || 380, 200), 800)}px`, backgroundImage: s.imageUrl ? `url(${s.imageUrl})` : undefined }}
      >
        <div className="hl-banner-inner">
          {s.title && <h2>{s.title}</h2>}
          {s.subtitle && <p>{s.subtitle}</p>}
          <div className="hl-actions">
            <HlButton text={s.buttonText} url={s.buttonUrl} kind="primary" />
            <HlButton text={s.button2Text} url={s.button2Url} kind="outline" />
          </div>
        </div>
      </section>
    );
  }

  if (s.type === "IMAGE_TEXT") {
    return (
      <section className={`hl-sec hl-theme-${theme}`}>
        <div className={`hl-split ${s.imageSide === "right" ? "right" : ""}`}>
          {s.imageUrl && <img src={s.imageUrl} alt={s.title || ""} loading="lazy" />}
          <div className="hl-text">
            {s.title && <h2>{s.title}</h2>}
            {s.subtitle && <p className="hl-sub">{s.subtitle}</p>}
            {paragraphs(s.body).map((p, i) => <p key={i}>{p}</p>)}
            <div className="hl-actions">
              <HlButton text={s.buttonText} url={s.buttonUrl} kind="primary" />
              <HlButton text={s.button2Text} url={s.button2Url} kind="outline" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (s.type === "VIDEO") {
    const v = embed(s.videoUrl);
    return (
      <section className={`hl-sec hl-theme-${theme} hl-a-${align}`}>
        <div className="hl-inner">
          {s.title && <h2>{s.title}</h2>}
          {s.subtitle && <p className="hl-sub">{s.subtitle}</p>}
          {v && (
            <div className="hl-video">
              {v.kind === "iframe"
                ? <iframe src={v.src} title={s.title || "Video"} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
                : <video src={v.src} controls playsInline preload="metadata" />}
            </div>
          )}
        </div>
      </section>
    );
  }

  // TEXT
  return (
    <section className={`hl-sec hl-theme-${theme} hl-a-${align}`}>
      <div className="hl-inner">
        {s.title && <h2>{s.title}</h2>}
        {s.subtitle && <p className="hl-sub">{s.subtitle}</p>}
        {paragraphs(s.body).map((p, i) => <p key={i}>{p}</p>)}
        <div className="hl-actions">
          <HlButton text={s.buttonText} url={s.buttonUrl} kind="primary" />
          <HlButton text={s.button2Text} url={s.button2Url} kind="outline" />
        </div>
      </div>
    </section>
  );
}
