import React from "react";
import {
  Search,
  MapPin,
  Star,
  BadgeCheck,
  Landmark,
  Clock,
  ChevronDown,
  X,
  Flower2
} from "lucide-react";

import { PageHeader, PageHero } from "./SharedLayout";
import SiteFooter from "./SiteFooter";
import "./EventsPage.css";
import "./AcademiesPage.css";

/* ---------- sample data (replace with API data later) ----------
   To use real photos, add  image: "/images/academies/<name>.png"  to an academy. */

const ACADEMIES = [
  { id: 1, name: "Kalakshetra Nritya Kendra", city: "Bengaluru", forms: ["Bharatanatyam", "Kuchipudi"], mode: "Offline", levels: ["Beginner", "Intermediate", "Advanced"], rating: 4.8, reviews: 96, verified: true, color: "#8a1f55" },
  { id: 2, name: "Nrityanjali Academy", city: "Chennai", forms: ["Kathak"], mode: "Offline", levels: ["Beginner", "Intermediate"], rating: 4.7, reviews: 64, verified: true, color: "#5f5a1f" },
  { id: 3, name: "Odissi Gurukul", city: "Hyderabad", forms: ["Odissi"], mode: "Online", levels: ["Beginner", "Intermediate", "Advanced"], rating: 4.9, reviews: 41, verified: false, color: "#0b5a55" },
  { id: 4, name: "Natya Sadhana Institute", city: "Mumbai", forms: ["Bharatanatyam", "Mohiniyattam"], mode: "Offline", levels: ["Beginner", "Advanced"], rating: 4.6, reviews: 52, verified: true, color: "#7a2424" },
  { id: 5, name: "Mayura School of Dance", city: "Pune", forms: ["Kathak", "Manipuri"], mode: "Online", levels: ["Beginner", "Intermediate"], rating: 4.5, reviews: 33, verified: false, color: "#24527a" },
  { id: 6, name: "Sattriya Kala Kendra", city: "Guwahati", forms: ["Sattriya"], mode: "Offline", levels: ["Beginner", "Intermediate", "Advanced"], rating: 4.8, reviews: 29, verified: true, color: "#5a3a7a" }
];

const COURSES = [
  { id: 1, title: "Bharatanatyam basics", length: "12 weeks", level: "Beginner", price: "₹ 6,000" },
  { id: 2, title: "Kathak for kids", length: "6 months", level: "Age 6–12", price: "₹ 9,000" },
  { id: 3, title: "Arangetram preparation", length: "1 year", level: "Advanced", price: "₹ 30,000" },
  { id: 4, title: "Online Odissi", length: "8 weeks", level: "All levels", price: "₹ 4,500" }
];

const FORMS = ["Bharatanatyam", "Kathak", "Kuchipudi", "Odissi", "Kathakali", "Mohiniyattam", "Manipuri", "Sattriya"];
const MODES = ["Offline", "Online"];
const LEVELS = ["Beginner", "Intermediate", "Advanced"];

/* ---------- pieces ---------- */

function Select({ label, value, options, onChange }) {
  return (
    <label className="ac-select">
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>
        <option value="">{label}</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
      <ChevronDown size={14} />
    </label>
  );
}

function Heading({ title }) {
  return (
    <div className="ac-heading">
      <span className="ac-line" />
      <h2>{title}</h2>
      <span className="ac-line" />
    </div>
  );
}

function AcademyCard({ academy, onEnquire }) {
  const initials = academy.name.split(" ").slice(0, 2).map((w) => w[0]).join("");
  return (
    <article className="ac-card">
      <div className="ac-card-img" style={{ background: academy.color }}>
        {academy.image ? (
          <img src={academy.image} alt={academy.name} loading="lazy" />
        ) : (
          <>
            <Landmark size={30} strokeWidth={1.4} />
            <span>{initials}</span>
          </>
        )}
        <span className="ac-mode">{academy.mode}</span>
      </div>
      <div className="ac-card-body">
        <h3>{academy.name}</h3>
        <p className="ac-meta"><MapPin size={13} /> {academy.city}</p>
        <p className="ac-forms">{academy.forms.join(", ")}</p>
        <div className="ac-rating">
          <Star size={14} fill="currentColor" />
          <strong>{academy.rating}</strong>
          <span>({academy.reviews})</span>
          {academy.verified && (
            <span className="ac-verified"><BadgeCheck size={13} /> Verified</span>
          )}
        </div>
        <div className="ac-actions">
          <button type="button" className="ac-primary">View profile</button>
          <button type="button" className="ac-secondary" onClick={() => onEnquire(academy)}>Enquire</button>
        </div>
      </div>
    </article>
  );
}

function EnquiryModal({ academy, onClose }) {
  const [sent, setSent] = React.useState(false);

  React.useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (e) => {
    e.preventDefault();
    setSent(true); // TODO: send to the backend (POST /academies/:id/enquiries)
  };

  return (
    <div className="ac-modal-bg" onClick={onClose}>
      <div className="ac-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="ac-modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <h3>Enquire at {academy.name}</h3>
        {sent ? (
          <>
            <p className="ac-sent">Thanks, your enquiry has been noted. The academy will get in touch with you.</p>
            <button type="button" className="ac-primary" onClick={onClose}>Close</button>
          </>
        ) : (
          <form onSubmit={submit}>
            <input required placeholder="Your name" aria-label="Your name" />
            <input required type="tel" placeholder="Phone number" aria-label="Phone number" />
            <select aria-label="Dance form" defaultValue={academy.forms[0]}>
              {academy.forms.map((f) => <option key={f}>{f}</option>)}
            </select>
            <textarea rows="3" placeholder="Tell us about the student (age, level, preferred timing)" aria-label="Message" />
            <button type="submit" className="ac-primary">Send enquiry</button>
          </form>
        )}
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export default function AcademiesPage() {
  const [text, setText] = React.useState("");
  const [form, setForm] = React.useState("");
  const [city, setCity] = React.useState("");
  const [mode, setMode] = React.useState("");
  const [level, setLevel] = React.useState("");
  const [enquiry, setEnquiry] = React.useState(null);

  const cities = [...new Set(ACADEMIES.map((a) => a.city))].sort();
  const q = text.trim().toLowerCase();

  const list = ACADEMIES.filter(
    (a) =>
      (!q || a.name.toLowerCase().includes(q) || a.city.toLowerCase().includes(q) || a.forms.join(" ").toLowerCase().includes(q)) &&
      (!form || a.forms.includes(form)) &&
      (!city || a.city === city) &&
      (!mode || a.mode === mode) &&
      (!level || a.levels.includes(level))
  );

  const anyFilter = text || form || city || mode || level;
  const reset = () => { setText(""); setForm(""); setCity(""); setMode(""); setLevel(""); };

  return (
    <div className="ev-page ac-page">
      <PageHeader active="academies" />

      <PageHero
        flat
        className="ac-hero"
        title={<>Dance <em>Academies</em></>}
        lines={["Learn Indian classical dance from", "trusted academies and gurus."]}
      />

      <div className="ac-search-wrap">
        <div className="ac-search">
          <Search size={18} />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search academy, dance form or city"
            aria-label="Search academies"
          />
          <button type="button" className="ac-primary">Search</button>
        </div>
      </div>

      <main className="ac-main">
        <div className="ac-filters">
          <Select label="Dance form" value={form} options={FORMS} onChange={setForm} />
          <Select label="City" value={city} options={cities} onChange={setCity} />
          <Select label="Online / Offline" value={mode} options={MODES} onChange={setMode} />
          <Select label="Level" value={level} options={LEVELS} onChange={setLevel} />
          {anyFilter && (
            <button type="button" className="ac-clear" onClick={reset}><X size={14} /> Clear all</button>
          )}
        </div>

        <Heading title="Find an academy" />
        <p className="ac-count">{list.length} {list.length === 1 ? "academy" : "academies"} found</p>

        {list.length > 0 ? (
          <div className="ac-grid">
            {list.map((a) => (
              <AcademyCard key={a.id} academy={a} onEnquire={setEnquiry} />
            ))}
          </div>
        ) : (
          <p className="ac-empty">No academies match these filters. Try clearing some of them.</p>
        )}

        <Heading title="Featured courses" />
        <div className="ac-courses">
          {COURSES.map((c) => (
            <article key={c.id} className="ac-course">
              <Flower2 size={18} strokeWidth={1.5} />
              <h3>{c.title}</h3>
              <p><Clock size={13} /> {c.length} · {c.level}</p>
              <strong>{c.price}</strong>
            </article>
          ))}
        </div>
      </main>

      <section className="ac-register">
        <h2>Run a dance academy?</h2>
        <p>List your courses and reach new students.</p>
        <button type="button">Register your academy</button>
      </section>

      <SiteFooter />

      {enquiry && <EnquiryModal academy={enquiry} onClose={() => setEnquiry(null)} />}
    </div>
  );
}