import React from "react";
import { X, Play } from "lucide-react";
import "./LearnVideo.css";

/* Works out if a link is a video: YouTube / Vimeo (embedded) or a direct video file. */
export function parseVideo(url) {
  const u = String(url || "").trim();
  let m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (m) return { kind: "embed", src: `https://www.youtube.com/embed/${m[1]}?autoplay=1&rel=0` };
  m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (m) return { kind: "embed", src: `https://player.vimeo.com/video/${m[1]}?autoplay=1` };
  if (/^https?:\/\/\S+\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(u)) return { kind: "file", src: u };
  return null;
}

/* A card in "Learn & Explore". If its Link is a video, clicking plays it on this page. */
export function LearnCard({ item, Wrap }) {
  const video = parseVideo(item.linkUrl);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const inner = (
    <>
      {item.imageUrl && <img src={item.imageUrl} alt={item.title} loading="lazy" />}
      <div className="learn-card-content">
        <h3>{item.title}</h3>
        <p>{item.description}</p>
      </div>
    </>
  );

  if (!video) return <Wrap className="learn-card" to={item.linkUrl}>{inner}</Wrap>;

  return (
    <>
      <button type="button" className="learn-card lv-card" onClick={() => setOpen(true)} aria-label={`Play video: ${item.title}`}>
        {inner}
        <span className="lv-badge"><Play size={14} /> Play</span>
      </button>
      {open && (
        <div className="lv-overlay" role="dialog" aria-modal="true" aria-label={item.title} onClick={() => setOpen(false)}>
          <div className="lv-player" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="lv-close" onClick={() => setOpen(false)} aria-label="Close video"><X size={20} /></button>
            <div className="lv-frame">
              {video.kind === "embed" ? (
                <iframe src={video.src} title={item.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
              ) : (
                <video src={video.src} controls autoPlay playsInline />
              )}
            </div>
            <h3>{item.title}</h3>
            {item.description && <p>{item.description}</p>}
          </div>
        </div>
      )}
    </>
  );
}
