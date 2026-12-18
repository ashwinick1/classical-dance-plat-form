import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Flower2,
  CalendarDays,
  CalendarPlus,
  Landmark,
  Trophy,
  Theater,
  UsersRound,
  MonitorPlay,
  Filter,
  MapPin,
  ArrowRight,
  Ticket,
  PenLine,
  Star,
  Check,
  Music,
  Heart,
  Award,
  Mic,
  Video,
  Sparkles,
  Globe,
  BookOpen,
  GraduationCap,
  Palette
} from "lucide-react";

import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "./api";
import { PageHeader, PageHero, CategoryBar } from "./SharedLayout";
import SiteFooter from "./SiteFooter";

import "./EventsPage.css";

/* =====================================
   DATA  (images live in public/images/)
===================================== */

/* Events come from the admin panel (/api/content/events). */

export const DANCE_FORMS = [
  "Bharatanatyam",
  "Kathak",
  "Kuchipudi",
  "Odissi",
  "Kathakali",
  "Mohiniyattam",
  "Manipuri",
  "Sattriya"
];

// Icon names the admin can choose for an event category (keep in sync with EVENT_ICONS in AdminApp.jsx)
const EVENT_ICONS = {
  Landmark, Trophy, Theater, UsersRound, MonitorPlay, Flower2, CalendarDays, Music, Star, Heart,
  Award, Ticket, Mic, Video, Sparkles, Globe, BookOpen, GraduationCap, Palette
};

const STATUS_TABS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "ongoing", label: "Ongoing" },
  { key: "past", label: "Past" }
];

const HIGHLIGHTS = [
  "Renowned artists and gurus",
  "National and regional events",
  "Workshops and learning sessions",
  "Online and offline participation",
  "Ticket booking and event registration"
];

const EMPTY_FILTERS = {
  dance: "",
  type: "",
  city: "",
  from: "",
  to: "",
  free: false,
  paid: false
};

const PAGE_SIZE = 4;
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];
const SHORT_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

/* =====================================
   HELPERS
===================================== */

export const parseDate = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const shortDate = (iso) => {
  const d = parseDate(iso);
  return `${SHORT_MONTHS[d.getMonth()]} ${String(d.getDate()).padStart(2, "0")}`;
};

const todayIso = () => {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
};

/* upcoming / ongoing / past, worked out from the dates every time the page opens */
function statusOf(ev) {
  if (!ev.start) return "upcoming";
  const today = todayIso();
  if (ev.end < today) return "past";
  if (ev.start > today) return "upcoming";
  return "ongoing";
}

/* turns a row from the API into what the page uses */
export function normalise(e, categories = []) {
  const cat = categories.find((c) => c.name === e.category);
  const start = e.startDate ? e.startDate.slice(0, 10) : null;
  const end = e.endDate ? e.endDate.slice(0, 10) : start;
  const ev = {
    id: e.id,
    title: e.title,
    type: e.category,
    dance: e.danceForm || "",
    start,
    end,
    venue: e.venue || e.location || "",
    city: e.city || "",
    ticket: e.isFree ? "Free" : "Paid",
    price: e.isFree ? null : e.price,
    image: e.imageUrl,
    description: e.description,
    organizer: e.organizer,
    dateLabel: e.dateLabel,
    linkUrl: e.linkUrl,
    bookingMode: e.bookingMode || null,
    bookingDefault: cat?.defaultBooking || "TICKETS"
  };
  ev.status = statusOf(ev);
  return ev;
}

export function formatRange(start, end, fallback) {
  if (!start) return fallback || "";
  const s = parseDate(start);
  if (start === end) return `${shortDate(start)}, ${s.getFullYear()}`;
  return `${shortDate(start)} – ${shortDate(end)}, ${parseDate(end).getFullYear()}`;
}

function matchesFilters(event, f) {
  if (f.dance && event.dance !== f.dance && event.dance !== "All Dance Forms") return false;
  if (f.type && event.type !== f.type) return false;
  if (f.city && event.city !== f.city) return false;
  if (f.from && event.end && parseDate(event.end) < parseDate(f.from)) return false;
  if (f.to && event.start && parseDate(event.start) > parseDate(f.to)) return false;
  if (f.free !== f.paid) {
    if (f.free && event.ticket !== "Free") return false;
    if (f.paid && event.ticket !== "Paid") return false;
  }
  return true;
}

/* =====================================
   FILTER SIDEBAR
===================================== */

function FilterPanel({ draft, setDraft, onApply, onClear, cities, types }) {
  const update = (key) => (e) =>
    setDraft({
      ...draft,
      [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value
    });

  return (
    <aside className="ev-filter">
      <h2>
        <Filter size={26} strokeWidth={1.6} /> Filter Events
      </h2>

      <label htmlFor="f-dance">Dance Form</label>
      <select id="f-dance" value={draft.dance} onChange={update("dance")}>
        <option value="">All Dance Forms</option>
        {DANCE_FORMS.map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>

      <label htmlFor="f-type">Event Type</label>
      <select id="f-type" value={draft.type} onChange={update("type")}>
        <option value="">All Event Types</option>
        {types.map((t) => (
          <option key={t} value={t}>{t}</option>
        ))}
      </select>

      <label htmlFor="f-city">Location</label>
      <select id="f-city" value={draft.city} onChange={update("city")}>
        <option value="">All Locations</option>
        {cities.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      <label>Date Range</label>
      <div className="ev-date-range">
        <input
          type="text"
          placeholder="From"
          aria-label="From date"
          value={draft.from}
          onChange={update("from")}
          onFocus={(e) => (e.target.type = "date")}
          onBlur={(e) => { if (!e.target.value) e.target.type = "text"; }}
        />
        <i />
        <input
          type="text"
          placeholder="To"
          aria-label="To date"
          value={draft.to}
          onChange={update("to")}
          onFocus={(e) => (e.target.type = "date")}
          onBlur={(e) => { if (!e.target.value) e.target.type = "text"; }}
        />
      </div>

      <label>Ticket Type</label>
      <label className="ev-check">
        <input type="checkbox" checked={draft.free} onChange={update("free")} />
        <span /> Free Events
      </label>
      <label className="ev-check">
        <input type="checkbox" checked={draft.paid} onChange={update("paid")} />
        <span /> Paid Events
      </label>

      <button type="button" className="ev-apply" onClick={onApply}>
        Apply Filters
      </button>
      <button type="button" className="ev-clear" onClick={onClear}>
        Clear All
      </button>
    </aside>
  );
}

/* =====================================
   EVENT CARD + LIST
===================================== */

/* Book Tickets (with ticket count) or Register Now: the admin can choose per event, otherwise it follows the type */
export const isTicketedEvent = (ev) =>
  (ev.bookingMode || ev.bookingDefault || "TICKETS") === "TICKETS";

function EventCard({ event }) {
  const bookable = isTicketedEvent(event);
  const done = event.status === "past";

  return (
    <article className="ev-card">
      {event.image ? (
        <img src={event.image} alt={event.title} loading="lazy" />
      ) : (
        <div className="ev-card-noimg" aria-hidden="true"><CalendarDays size={40} strokeWidth={1.4} /></div>
      )}

      <div className="ev-card-body">
        <span className="ev-tag">{event.type}</span>
        <h3>{event.title}</h3>

        <p>
          <CalendarDays size={15} />
          <span>{formatRange(event.start, event.end, event.dateLabel)}</span>
        </p>
        <p>
          <MapPin size={15} />
          <span>
            {event.venue}
            {event.city && event.city !== "Online" ? `, ${event.city}` : ""}
          </span>
        </p>
      </div>

      <div className="ev-card-actions">
        <Link to={`/events/${event.id}`} className="ev-btn ev-btn-light">
          View Details <ArrowRight size={15} />
        </Link>
        {!done && (
          <Link to={`/events/${event.id}#book`} className="ev-btn ev-btn-dark">
            {bookable ? <Ticket size={17} /> : <PenLine size={17} />}
            {bookable ? "Book Tickets" : "Register Now"}
          </Link>
        )}
      </div>
    </article>
  );
}

function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <nav className="ev-pagination" aria-label="Pagination">
      <button
        type="button"
        className="ev-page-arrow"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft size={20} />
      </button>

      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          className={n === page ? "active" : ""}
          onClick={() => onChange(n)}
        >
          {n}
        </button>
      ))}

      <button
        type="button"
        className="ev-page-arrow"
        disabled={page === pages}
        onClick={() => onChange(page + 1)}
        aria-label="Next page"
      >
        <ChevronRight size={20} />
      </button>
    </nav>
  );
}

/* =====================================
   CALENDAR + HIGHLIGHTS
===================================== */

function EventCalendar({ events }) {
  const first = events.find((e) => e.start && e.status !== "past");
  const [view, setView] = React.useState(() => {
    const d = first ? parseDate(first.start) : new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const { year, month } = view;
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const eventDays = React.useMemo(() => {
    const set = new Set();
    events.forEach((e) => {
      if (!e.start) return;
      const s = parseDate(e.start);
      const en = parseDate(e.end);
      for (let d = new Date(s); d <= en; d.setDate(d.getDate() + 1)) {
        if (d.getFullYear() === year && d.getMonth() === month) set.add(d.getDate());
      }
    });
    return set;
  }, [events, year, month]);

  const shift = (delta) => {
    const d = new Date(year, month + delta, 1);
    setView({ year: d.getFullYear(), month: d.getMonth() });
  };

  const cells = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
  ];

  return (
    <section className="ev-panel">
      <h2>
        <CalendarDays size={24} strokeWidth={1.6} /> Event Calendar
      </h2>

      <div className="ev-calendar">
        <div className="ev-calendar-head">
          <button type="button" onClick={() => shift(-1)} aria-label="Previous month">
            <ChevronLeft size={20} />
          </button>
          <strong>{MONTH_NAMES[month]} {year}</strong>
          <button type="button" onClick={() => shift(1)} aria-label="Next month">
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="ev-calendar-grid">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <span key={d} className="ev-dow">{d}</span>
          ))}
          {cells.map((day, i) =>
            day === null ? (
              <span key={`e${i}`} />
            ) : (
              <span key={day} className={eventDays.has(day) ? "has-event" : ""}>
                {day}
              </span>
            )
          )}
        </div>
      </div>
    </section>
  );
}

function Highlights() {
  return (
    <section className="ev-panel ev-highlights">
      <h2>
        <Star size={24} strokeWidth={1.6} /> Event Highlights
      </h2>
      <ul>
        {HIGHLIGHTS.map((h) => (
          <li key={h}>
            <Check size={17} strokeWidth={2.4} /> {h}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* =====================================
   PAGE
===================================== */

export default function EventsPage() {
  const [params] = useSearchParams();
  const presetDance = DANCE_FORMS.includes(params.get("dance")) ? params.get("dance") : "";
  const initial = { ...EMPTY_FILTERS, dance: presetDance };

  const [draft, setDraft] = React.useState(initial);
  const [filters, setFilters] = React.useState(initial);
  const [status, setStatus] = React.useState("upcoming");
  const [page, setPage] = React.useState(1);

  const [events, setEvents] = React.useState(null); // null = loading
  const [loadError, setLoadError] = React.useState(false);
  const [categories, setCategories] = React.useState([]);
  const navigate = useNavigate();

  React.useEffect(() => {
    let cancelled = false;
    api("/content/events")
      .then((d) => {
        if (cancelled) return;
        setCategories(d.categories || []);
        setEvents((d.events || []).map((e) => normalise(e, d.categories || [])));
      })
      .catch(() => { if (!cancelled) { setLoadError(true); setEvents([]); } });
    return () => { cancelled = true; };
  }, []);

  const list = events || [];
  const cities = Array.from(new Set(list.map((e) => e.city).filter(Boolean))).sort();

  const applyFilters = () => {
    setFilters(draft);
    setPage(1);
  };

  const clearFilters = () => {
    setDraft(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
    setPage(1);
  };

  const selectCategory = (type) => {
    setDraft((d) => ({ ...d, type }));
    setFilters((f) => ({ ...f, type }));
    setPage(1);
  };

  const byDate = (a, b) => (a.start || "9999").localeCompare(b.start || "9999");
  const visible = list
    .filter((e) => e.status === status && matchesFilters(e, filters))
    .sort(status === "past" ? (a, b) => byDate(b, a) : byDate);

  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const pageItems = visible.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const statusLabel = STATUS_TABS.find((s) => s.key === status).label;

  return (
    <div className="ev-page">
      <PageHeader active="events" />
      <PageHero
        title="Events"
        lines={["Discover, Participate & Celebrate", "Indian Classical Dance"]}
      />
      <CategoryBar
        tabs={[
          { label: "All Events", key: "", Icon: CalendarDays },
          ...categories.map((c) => ({ label: c.label, key: c.name, Icon: EVENT_ICONS[c.icon] || CalendarDays }))
        ]}
        activeKey={filters.type}
        onSelect={selectCategory}
        cta={{
          Icon: CalendarPlus,
          title: "Organize an Event",
          text: "Create, publish and manage your events",
          href: "#organize",
          onClick: () => navigate("/events/organize")
        }}
      />

      <main className="ev-layout">
        <FilterPanel
          draft={draft}
          setDraft={setDraft}
          onApply={applyFilters}
          onClear={clearFilters}
          cities={cities}
          types={categories.map((c) => c.name)}
        />

        <section className="ev-main">
          <div className="ev-main-head">
            <h2>{statusLabel} Events</h2>

            <div className="ev-status-tabs" role="tablist">
              {STATUS_TABS.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  role="tab"
                  aria-selected={status === s.key}
                  className={status === s.key ? "active" : ""}
                  onClick={() => {
                    setStatus(s.key);
                    setPage(1);
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {events === null ? (
            <p className="ev-empty">Loading events...</p>
          ) : loadError ? (
            <p className="ev-empty">Events could not be loaded right now. Please try again in a little while.</p>
          ) : pageItems.length === 0 ? (
            <p className="ev-empty">
              No {statusLabel.toLowerCase()} events match your filters.
            </p>
          ) : (
            <div className="ev-grid">
              {pageItems.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                />
              ))}
            </div>
          )}

          <Pagination page={current} pages={pages} onChange={setPage} />
        </section>

        <div className="ev-side">
          <EventCalendar events={list} />
          <Highlights />
        </div>
      </main>
      <SiteFooter />

    </div>
  );
}
