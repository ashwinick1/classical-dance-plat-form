import React from "react";
import { Link, useParams } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  CalendarDays,
  UsersRound,
  GraduationCap
} from "lucide-react";

import { PageHeader, PageHero } from "./SharedLayout";
import SiteFooter from "./SiteFooter";
import { DANCE_FORMS, getDanceForm } from "./danceFormsData";
import "./EventsPage.css";
import "./DanceFormsPage.css";

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "history", label: "History" },
  { id: "costume", label: "Costume & Jewellery" },
  { id: "technique", label: "Technique" },
  { id: "music", label: "Music & Instruments" },
  { id: "repertoire", label: "Repertoire" },
  { id: "contributors", label: "Notable Contributors" }
];

function Block({ id, title, children }) {
  return (
    <section className="dd-block" id={id}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function List({ items }) {
  return (
    <ul className="dd-list">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default function DanceFormDetailPage() {
  const { slug } = useParams();
  const form = getDanceForm(slug);

  if (!form) {
    return (
      <div className="ev-page df-page">
        <PageHeader active="dance" />
        <section className="df-notfound">
          <h1>Dance form not found</h1>
          <p>We couldn't find that dance form. Choose one of the eight below.</p>
          <div className="df-chips">
            {DANCE_FORMS.map((d) => (
              <Link key={d.slug} to={`/dance-forms/${d.slug}`}>{d.name}</Link>
            ))}
          </div>
        </section>
        <SiteFooter />
      </div>
    );
  }

  const index = DANCE_FORMS.findIndex((d) => d.slug === form.slug);
  const prev = DANCE_FORMS[(index + DANCE_FORMS.length - 1) % DANCE_FORMS.length];
  const next = DANCE_FORMS[(index + 1) % DANCE_FORMS.length];
  const q = encodeURIComponent(form.name);

  return (
    <div className="ev-page df-page">
      <PageHeader active="dance" />
      <PageHero flat title={form.name} lines={[form.tagline, `Origin: ${form.origin}`]} />

      <nav className="dd-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link> <ChevronRight size={14} />
        <Link to="/dance-forms">Dance Forms</Link> <ChevronRight size={14} />
        <span>{form.name}</span>
      </nav>

      <div className="dd-layout">
        {/* left: on this page */}
        <aside className="dd-toc">
          <h3>On this page</h3>
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`}>{s.label}</a>
          ))}
        </aside>

        {/* centre: content */}
        <article className="dd-content">
          <Block id="overview" title="Overview">
            <div className="dd-overview">
              <img src={`/images/dance/${form.slug}.png`} alt={form.name} />
              <div>
                {form.overview.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
          </Block>

          <Block id="history" title="History & Cultural Context">
            {form.history.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </Block>

          <Block id="costume" title="Costume & Jewellery">
            <p>{form.costume.intro}</p>
            <List items={form.costume.items} />
          </Block>

          <Block id="technique" title="Technique & Gestures">
            <List items={form.technique} />
          </Block>

          <Block id="music" title="Music & Instruments">
            <p>{form.musicInfo.intro}</p>
            <div className="dd-chips">
              {form.musicInfo.instruments.map((i) => (
                <span key={i}>{i}</span>
              ))}
            </div>
          </Block>

          <Block id="repertoire" title="Repertoire">
            <List items={form.repertoire} />
          </Block>

          <Block id="contributors" title="Notable Contributors">
            <div className="dd-people">
              {form.contributors.map((c) => (
                <div className="dd-person" key={c.name}>
                  <strong>{c.name}</strong>
                  <span>{c.note}</span>
                </div>
              ))}
            </div>
          </Block>

          <div className="dd-prevnext">
            <Link to={`/dance-forms/${prev.slug}`}>
              <ChevronLeft size={18} />
              <span>
                <small>Previous</small>
                {prev.name}
              </span>
            </Link>
            <Link to={`/dance-forms/${next.slug}`} className="next">
              <span>
                <small>Next</small>
                {next.name}
              </span>
              <ChevronRight size={18} />
            </Link>
          </div>
        </article>

        {/* right: facts + related */}
        <aside className="dd-side">
          <section className="ev-panel">
            <h2>Quick Facts</h2>
            <dl className="dd-facts">
              {form.facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="ev-panel">
            <h2>Connect with {form.name}</h2>
            <div className="dd-links">
              <Link to={`/events?dance=${q}`}>
                <CalendarDays size={18} /> Upcoming events
              </Link>
              <Link to={`/artists?dance=${q}`}>
                <UsersRound size={18} /> Artists and gurus
              </Link>
              <Link to="/#academies">
                <GraduationCap size={18} /> Academies and classes
              </Link>
              <Link to="/dance-forms">
                <MapPin size={18} /> All dance forms
              </Link>
            </div>
          </section>
        </aside>
      </div>
      <SiteFooter />
    </div>
  );
}