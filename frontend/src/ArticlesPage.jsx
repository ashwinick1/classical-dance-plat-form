import React from "react";
import { Link, useParams } from "react-router-dom";
import { PageHeader, PageHero } from "./SharedLayout";
import SiteFooter from "./SiteFooter";
import { api } from "./api";
import "./EventsPage.css";
import "./CommunityPages.css";

const dateText = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");

export default function ArticlesPage() {
  const [items, setItems] = React.useState(null);
  const [error, setError] = React.useState("");
  const [cat, setCat] = React.useState("All");

  React.useEffect(() => {
    let alive = true;
    api("/content/articles").then((d) => alive && setItems(d.items || [])).catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, []);

  const cats = items ? ["All", ...Array.from(new Set(items.map((a) => a.category).filter(Boolean)))] : ["All"];
  const shown = items ? items.filter((a) => cat === "All" || a.category === cat) : [];

  return (
    <div className="ev-page">
      <PageHeader active="learn" />
      <PageHero title="Articles & Insights" lines={["Read about history, techniques and traditions"]} flat />
      <main className="cm-main">
        <div className="cm-top">
          {cats.length > 2 && (
            <div className="cm-cats">
              {cats.map((c) => <button key={c} type="button" className={c === cat ? "on" : ""} onClick={() => setCat(c)}>{c}</button>)}
            </div>
          )}
          <Link className="cm-add" to="/articles/add">+ Write an article</Link>
        </div>
        {error && <p className="cm-note">Could not load articles. {error}</p>}
        {items === null && !error && <p className="cm-note">Loading articles...</p>}
        {items && shown.length === 0 && <p className="cm-note">No articles yet. Please check back soon.</p>}
        <div className="cm-articles">
          {shown.map((a) => (
            <Link key={a.id} className="cm-article" to={`/articles/${a.id}`}>
              {a.imageUrl && <span className="cm-article-img" style={{ backgroundImage: `url(${a.imageUrl})` }} />}
              <span className="cm-article-body">
                <strong>{a.title}</strong>
                {a.category && <em>{a.category}</em>}
                {a.summary && <span>{a.summary}</span>}
                <small>{[a.author, dateText(a.createdAt)].filter(Boolean).join(" · ")}</small>
              </span>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function ArticleDetailPage() {
  const { id } = useParams();
  const [item, setItem] = React.useState(null);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let alive = true;
    setItem(null);
    api(`/content/articles/${id}`).then((d) => alive && setItem(d.item)).catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [id]);

  return (
    <div className="ev-page">
      <PageHeader active="learn" />
      <main className="cm-read">
        <Link className="cm-back" to="/articles">Back to articles</Link>
        {error && <p className="cm-note">{error}</p>}
        {!item && !error && <p className="cm-note">Loading...</p>}
        {item && (
          <article>
            <h2>{item.title}</h2>
            <p className="cm-meta">{[item.author, dateText(item.createdAt), item.category].filter(Boolean).join(" · ")}</p>
            {item.imageUrl && <img src={item.imageUrl} alt="" />}
            {item.body.split(/\n\s*\n/).map((para, i) => <p key={i}>{para}</p>)}
          </article>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
