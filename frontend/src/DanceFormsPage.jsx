import React from "react";
import { Link } from "react-router-dom";
import { MapPin, ArrowRight, Search } from "lucide-react";

import { PageHeader, PageHero } from "./SharedLayout";
import SiteFooter from "./SiteFooter";
import { DANCE_FORMS, REGIONS } from "./danceFormsData";
import "./EventsPage.css";
import "./DanceFormsPage.css";

export default function DanceFormsPage() {
  const [query, setQuery] = React.useState("");
  const [region, setRegion] = React.useState("All");

  const visible = DANCE_FORMS.filter((d) => {
    const q = query.trim().toLowerCase();
    const matchesText =
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.origin.toLowerCase().includes(q) ||
      d.short.toLowerCase().includes(q);
    const matchesRegion = region === "All" || d.region === region;
    return matchesText && matchesRegion;
  });

  return (
    <div className="ev-page df-page">
      <PageHeader active="dance" />
      <PageHero
        flat
        title="Dance Forms"
        lines={[
          "Explore the Eight Classical Dance Forms of India",
          "Origins, traditions, costumes, music and techniques"
        ]}
      />

      <section className="df-intro">
        <h2>The Eight Indian Classical Dance Forms</h2>
        <div className="df-divider"><span /> ✿ <span /></div>
        <p>
          India's classical dances are living traditions that grew from temples,
          courts and community worship. Each has its own history, movement
          vocabulary, music and costume. Choose a dance form to explore its
          heritage, then find related artists, academies and events.
        </p>
      </section>

      <section className="df-toolbar">
        <label className="df-search">
          <Search size={18} />
          <input
            type="search"
            placeholder="Search dance forms or states"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>

        <div className="df-chips" role="tablist">
          {REGIONS.map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={region === r}
              className={region === r ? "active" : ""}
              onClick={() => setRegion(r)}
            >
              {r}
            </button>
          ))}
        </div>
      </section>

      <section className="df-grid-wrap">
        {visible.length === 0 ? (
          <p className="ev-empty">No dance forms match your search.</p>
        ) : (
          <div className="df-grid">
            {visible.map((d) => (
              <article className="df-card" key={d.slug}>
                <Link to={`/dance-forms/${d.slug}`} className="df-card-photo">
                  <img src={`/images/dance/${d.slug}.png`} alt={d.name} loading="lazy" />
                </Link>

                <div className="df-card-body">
                  <h3>
                    <Link to={`/dance-forms/${d.slug}`}>{d.name}</Link>
                  </h3>
                  <p className="df-origin">
                    <MapPin size={14} /> {d.origin}
                  </p>
                  <p className="df-short">{d.short}</p>
                  <Link to={`/dance-forms/${d.slug}`} className="ev-btn ev-btn-light">
                    Explore <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="df-glance">
        <h2>At a Glance</h2>
        <div className="df-divider"><span /> ✿ <span /></div>

        <div className="df-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Dance form</th>
                <th>Origin</th>
                <th>Region</th>
                <th>Music tradition</th>
              </tr>
            </thead>
            <tbody>
              {DANCE_FORMS.map((d) => (
                <tr key={d.slug}>
                  <td>
                    <Link to={`/dance-forms/${d.slug}`}>{d.name}</Link>
                  </td>
                  <td>{d.origin}</td>
                  <td>{d.region}</td>
                  <td>{d.music}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}