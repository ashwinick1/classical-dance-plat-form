import React from "react";
import { X, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader, PageHero } from "./SharedLayout";
import SiteFooter from "./SiteFooter";
import { api } from "./api";
import "./EventsPage.css";
import "./VideosPage.css";

/* Works out how to play a link: YouTube / Vimeo (embedded) or a direct video file. */
export function parseVideo(url) {
  const u = String(url || "").trim();
  let m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (m) return { kind: "embed", src: `https://www.youtube.com/embed/${m[1]}?autoplay=1&rel=0`, thumb: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` };
  m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (m) return { kind: "embed", src: `https://player.vimeo.com/video/${m[1]}?autoplay=1`, thumb: "" };
  if (/\.(mp4|webm|ogg|mov|mp3)(\?.*)?$/i.test(u)) return { kind: "file", src: u, thumb: "" };
  return { kind: "link", src: u, thumb: "" };
}

export default function VideosPage() {
  const [items, setItems] = React.useState(null);
  const [error, setError] = React.useState("");
  const [cat, setCat] = React.useState("All");
  const [playing, setPlaying] = React.useState(null);

  React.useEffect(() => {
    let alive = true;
    api("/content/videos").then((d) => alive && setItems(d.items || [])).catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, []);

  React.useEffect(() => {
    if (!playing) return undefined;
    const onKey = (e) => e.key === "Escape" && setPlaying(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [playing]);

  const cats = items ? ["All", ...Array.from(new Set(items.map((v) => v.category).filter(Boolean)))] : ["All"];
  const shown = items ? items.filter((v) => cat === "All" || v.category === cat) : [];
  const info = playing ? parseVideo(playing.videoUrl) : null;

  return (
    <div className="ev-page">
      <PageHeader active="learn" />
      <PageHero title="Performance Videos" lines={["Watch curated performances and highlights"]} flat />
      <main className="vg-main">
        <div className="vg-add"><Link to="/videos/add">+ Add your video</Link></div>
        {cats.length > 2 && (
          <div className="vg-cats" role="tablist">
            {cats.map((c) => (
              <button key={c} type="button" className={c === cat ? "on" : ""} onClick={() => setCat(c)}>{c}</button>
            ))}
          </div>
        )}
        {error && <p className="vg-note">Could not load videos. {error}</p>}
        {items === null && !error && <p className="vg-note">Loading videos...</p>}
        {items && shown.length === 0 && <p className="vg-note">No videos yet. Please check back soon.</p>}
        <div className="vg-grid">
          {shown.map((v) => {
            const p = parseVideo(v.videoUrl);
            const thumb = v.thumbnailUrl || p.thumb;
            const open = () => (p.kind === "link" ? window.open(p.src, "_blank", "noopener") : setPlaying(v));
            return (
              <button type="button" key={v.id} className="vg-card" onClick={open}>
                <span className="vg-thumb" style={thumb ? { backgroundImage: `url(${thumb})` } : undefined}>
                  <span className="vg-play"><Play size={22} /></span>
                </span>
                <span className="vg-body">
                  <strong>{v.title}</strong>
                  {v.category && <em>{v.category}</em>}
                  {v.description && <span>{v.description}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </main>
      {playing && info && (
        <div className="vg-overlay" role="dialog" aria-modal="true" aria-label={playing.title} onClick={() => setPlaying(null)}>
          <div className="vg-player" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="vg-close" onClick={() => setPlaying(null)} aria-label="Close video"><X size={20} /></button>
            <div className="vg-frame">
              {info.kind === "embed" ? (
                <iframe src={info.src} title={playing.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
              ) : (
                <video src={info.src} controls autoPlay playsInline />
              )}
            </div>
            <h3>{playing.title}</h3>
            {playing.description && <p>{playing.description}</p>}
          </div>
        </div>
      )}
      <SiteFooter />
    </div>
  );
}

