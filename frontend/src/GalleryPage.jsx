import React from "react";
import { Link } from "react-router-dom";
import { PageHeader, PageHero } from "./SharedLayout";
import SiteFooter from "./SiteFooter";
import { api } from "./api";
import "./EventsPage.css";
import "./CommunityPages.css";

export default function GalleryPage() {
  const [items, setItems] = React.useState(null);
  const [error, setError] = React.useState("");
  const [cat, setCat] = React.useState("All");
  const [open, setOpen] = React.useState(null);

  React.useEffect(() => {
    let alive = true;
    api("/content/photos").then((d) => alive && setItems(d.items || [])).catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, []);

  React.useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const cats = items ? ["All", ...Array.from(new Set(items.map((p) => p.category).filter(Boolean)))] : ["All"];
  const shown = items ? items.filter((p) => cat === "All" || p.category === cat) : [];

  return (
    <div className="ev-page">
      <PageHeader active="learn" />
      <PageHero title="Photo Gallery" lines={["Explore moments from performances and events"]} flat />
      <main className="cm-main">
        <div className="cm-top">
          {cats.length > 2 && (
            <div className="cm-cats">
              {cats.map((c) => <button key={c} type="button" className={c === cat ? "on" : ""} onClick={() => setCat(c)}>{c}</button>)}
            </div>
          )}
          <Link className="cm-add" to="/gallery/add">+ Add your photo</Link>
        </div>
        {error && <p className="cm-note">Could not load photos. {error}</p>}
        {items === null && !error && <p className="cm-note">Loading photos...</p>}
        {items && shown.length === 0 && <p className="cm-note">No photos yet. Please check back soon.</p>}
        <div className="cm-photos">
          {shown.map((p) => (
            <button key={p.id} type="button" className="cm-photo" onClick={() => setOpen(p)} aria-label={`View photo: ${p.title}`}>
              <img src={p.imageUrl} alt={p.title} loading="lazy" />
            </button>
          ))}
        </div>
      </main>
      {open && (
        <div className="cm-lightbox" role="dialog" aria-modal="true" aria-label={open.title} onClick={() => setOpen(null)}>
          <button type="button" className="cm-close" onClick={() => setOpen(null)} aria-label="Close photo">×</button>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={open.imageUrl} alt={open.title} />
            <figcaption>{open.title}{open.caption && <small>{open.caption}</small>}</figcaption>
          </figure>
        </div>
      )}
      <SiteFooter />
    </div>
  );
}
