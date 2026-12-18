import React from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  ChevronRight, CalendarDays, MapPin, Ticket, PenLine, Tag, UserRound,
  ExternalLink, Check, ArrowRight
} from "lucide-react";
import { api } from "./api";
import { useAuth } from "./AuthContext";
import { PageHeader } from "./SharedLayout";
import SiteFooter from "./SiteFooter";
import { normalise, formatRange, isTicketedEvent, DANCE_FORMS } from "./EventsPage";
import "./EventsPage.css";
import "./EventPages.css";

const rupees = (n) => `₹ ${Number(n).toLocaleString("en-IN")}`;
const STATUS_LABEL = { upcoming: "Upcoming", ongoing: "Happening now", past: "Ended" };

function Crumbs({ last }) {
  return (
    <nav className="evp-crumbs" aria-label="Breadcrumb">
      <Link to="/">Home</Link> <ChevronRight size={14} />
      <Link to="/events">Events</Link> <ChevronRight size={14} />
      <span>{last}</span>
    </nav>
  );
}

function Shell({ children, last }) {
  return (
    <div className="ev-page evp-page">
      <PageHeader active="events" />
      <main className="evp-main">
        <Crumbs last={last} />
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

/* ============================================================
   EVENT DETAILS PAGE  (/events/:id)  with booking on the side
============================================================ */

function BookingCard({ event, ticketed }) {
  const { user } = useAuth();
  const [form, setForm] = React.useState({ name: "", email: "", phone: "", seats: 1, note: "" });
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [message, setMessage] = React.useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  // fill in the logged-in person's details once they are known
  React.useEffect(() => {
    if (!user) return;
    setForm((f) => ({ ...f, name: f.name || user.name || "", email: f.email || user.email || "", phone: f.phone || user.phone || "" }));
  }, [user]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = { name: form.name, email: form.email, phone: form.phone, note: form.note };
      if (ticketed) body.seats = Number(form.seats);
      const res = await api(`/content/events/${event.id}/book`, { method: "POST", body });
      setMessage(res.message);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const total = ticketed && event.price != null ? event.price * (Number(form.seats) || 1) : null;

  if (event.status === "past") {
    return (
      <aside className="evp-aside" id="book">
        <div className="evp-card evp-booking">
          <h2>This event has ended</h2>
          <p className="evp-muted">Bookings are closed. Have a look at our upcoming events.</p>
          <Link to="/events" className="evp-btn dark">See upcoming events <ArrowRight size={16} /></Link>
        </div>
      </aside>
    );
  }

  return (
    <aside className="evp-aside" id="book">
      <div className="evp-card evp-booking">
        <h2>{ticketed ? "Book Tickets" : "Register Now"}</h2>
        <p className="evp-price">
          {event.ticket === "Free" ? "Free entry" : event.price != null ? <>{rupees(event.price)} <small>per person</small></> : "Paid event"}
        </p>

        {message ? (
          <div className="evp-done" role="status">
            <span className="evp-done-icon"><Check size={26} strokeWidth={2.4} /></span>
            <p>{message}</p>
            <Link to="/events" className="evp-btn light">Back to events</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="evp-form">
            {error && <div className="evp-error" role="alert">{error}</div>}
            <label>Full name *
              <input value={form.name} onChange={set("name")} required minLength={2} maxLength={120} autoComplete="name" />
            </label>
            <label>Email *
              <input type="email" value={form.email} onChange={set("email")} required maxLength={190} autoComplete="email" />
            </label>
            <label>Phone *
              <input type="tel" value={form.phone} onChange={set("phone")} required minLength={7} maxLength={20} autoComplete="tel" />
            </label>
            {ticketed && (
              <label>Number of tickets
                <select value={form.seats} onChange={set("seats")}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
            )}
            <label>Message (optional)
              <textarea rows={2} value={form.note} onChange={set("note")} maxLength={500} />
            </label>

            {total != null && total > 0 && <p className="evp-total">Total: <strong>{rupees(total)}</strong></p>}
            <button className="evp-btn dark wide" disabled={busy}>
              {busy ? "Sending..." : ticketed ? "Request tickets" : "Register"}
            </button>
            <p className="evp-note">
              {event.ticket === "Free"
                ? "This is a free event. The organizers will confirm your place."
                : "No payment is taken here. The organizers will confirm your request and share payment details."}
            </p>
          </form>
        )}
      </div>
    </aside>
  );
}

export function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = React.useState(undefined); // undefined = loading, null = not found
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    window.scrollTo(0, 0);
    api("/content/events")
      .then((d) => {
        if (cancelled) return;
        const row = (d.events || []).find((e) => String(e.id) === String(id));
        setEvent(row ? normalise(row, d.categories || []) : null);
      })
      .catch(() => { if (!cancelled) { setFailed(true); setEvent(null); } });
    return () => { cancelled = true; };
  }, [id]);

  // opened from "Book Tickets": go straight to the booking form
  React.useEffect(() => {
    if (event && window.location.hash === "#book") {
      document.getElementById("book")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [event]);

  if (event === undefined) return <Shell last="Loading..."><p className="evp-muted">Loading event...</p></Shell>;
  if (event === null) {
    return (
      <Shell last="Not found">
        <div className="evp-card evp-center">
          <h1>{failed ? "Event could not be loaded" : "Event not found"}</h1>
          <p className="evp-muted">{failed ? "Please try again in a little while." : "This event may have been removed or is no longer listed."}</p>
          <Link to="/events" className="evp-btn dark">Back to events</Link>
        </div>
      </Shell>
    );
  }

  const ticketed = isTicketedEvent(event);
  const place = event.venue + (event.city && event.city !== "Online" ? `, ${event.city}` : "");
  const facts = [
    { Icon: CalendarDays, label: "Date", value: formatRange(event.start, event.end, event.dateLabel) },
    { Icon: MapPin, label: "Venue", value: place },
    { Icon: Ticket, label: "Tickets", value: event.ticket === "Free" ? "Free entry" : event.price != null ? `${rupees(event.price)} per person` : "Paid event" },
    event.dance && { Icon: Tag, label: "Dance form", value: event.dance },
    event.organizer && { Icon: UserRound, label: "Organized by", value: event.organizer }
  ].filter(Boolean);

  return (
    <Shell last={event.title}>
      <div className="evp-layout">
        <article className="evp-content">
          {event.image && <img className="evp-cover" src={event.image} alt={event.title} />}

          <div className="evp-card">
            <div className="evp-chips">
              <span className="evp-tag">{event.type}</span>
              <span className={`evp-status ${event.status}`}>{STATUS_LABEL[event.status]}</span>
            </div>
            <h1>{event.title}</h1>

            <ul className="evp-facts">
              {facts.map(({ Icon, label, value }) => (
                <li key={label}>
                  <span className="evp-fact-icon"><Icon size={20} strokeWidth={1.7} /></span>
                  <span><small>{label}</small><strong>{value}</strong></span>
                </li>
              ))}
            </ul>

            <h2>About this event</h2>
            {event.description
              ? <p className="evp-desc">{event.description}</p>
              : <p className="evp-muted">More details will be added soon.</p>}

            {event.linkUrl && (
              <a className="evp-btn light" href={event.linkUrl} target="_blank" rel="noopener noreferrer">
                More information <ExternalLink size={15} />
              </a>
            )}
          </div>
        </article>

        <BookingCard event={event} ticketed={ticketed} />
      </div>
    </Shell>
  );
}

/* ============================================================
   ORGANIZE AN EVENT PAGE  (/events/organize)
============================================================ */

export function OrganizeEventPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = new Date().toISOString().slice(0, 10);
  const [types, setTypes] = React.useState([]);
  React.useEffect(() => {
    api("/content/events").then((d) => setTypes((d.categories || []).map((c) => c.name))).catch(() => {});
  }, []);
  const [form, setForm] = React.useState({
    organizerName: "", email: "", phone: "",
    title: "", eventType: "", danceForm: "",
    startDate: "", endDate: "", venue: "", city: "",
    isFree: false, price: "", description: ""
  });
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [message, setMessage] = React.useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  React.useEffect(() => { window.scrollTo(0, 0); }, []);
  React.useEffect(() => {
    if (!user) return;
    setForm((f) => ({ ...f, organizerName: f.organizerName || user.name || "", email: f.email || user.email || "", phone: f.phone || user.phone || "" }));
  }, [user]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = {
        ...form,
        danceForm: form.danceForm || null,
        endDate: form.endDate || null,
        price: form.isFree || form.price === "" ? null : Number(form.price)
      };
      const res = await api("/content/event-submissions", { method: "POST", body });
      setMessage(res.message);
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      window.scrollTo(0, 0);
    } finally {
      setBusy(false);
    }
  };

  if (message) {
    return (
      <Shell last="Organize an Event">
        <div className="evp-card evp-center evp-done" role="status">
          <span className="evp-done-icon"><Check size={30} strokeWidth={2.4} /></span>
          <h1>Request sent</h1>
          <p>{message}</p>
          <Link to="/events" className="evp-btn dark">Back to events</Link>
        </div>
      </Shell>
    );
  }

  return (
    <Shell last="Organize an Event">
      <div className="evp-head">
        <h1>Organize an Event</h1>
        <p className="evp-muted">Tell us about your event. Our team reviews it and publishes it on the website.</p>
      </div>

      <form className="evp-organize evp-form" onSubmit={submit}>
        {error && <div className="evp-error" role="alert">{error}</div>}

        <section className="evp-card">
          <h2>1. Your details</h2>
          <div className="evp-grid">
            <label>Your name *
              <input value={form.organizerName} onChange={set("organizerName")} required minLength={2} maxLength={120} autoComplete="name" />
            </label>
            <label>Email *
              <input type="email" value={form.email} onChange={set("email")} required maxLength={190} autoComplete="email" />
            </label>
            <label>Phone *
              <input type="tel" value={form.phone} onChange={set("phone")} required minLength={7} maxLength={20} autoComplete="tel" />
            </label>
          </div>
        </section>

        <section className="evp-card">
          <h2>2. Event details</h2>
          <div className="evp-grid">
            <label className="span2">Event name *
              <input value={form.title} onChange={set("title")} required minLength={3} maxLength={200} />
            </label>
            <label>Event type *
              <select value={form.eventType} onChange={set("eventType")} required>
                <option value="">Choose...</option>
                {types.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            <label>Dance form
              <select value={form.danceForm} onChange={set("danceForm")}>
                <option value="">Any / not specific</option>
                {DANCE_FORMS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </label>
            <label>Start date *
              <input type="date" value={form.startDate} min={today} onChange={set("startDate")} required />
            </label>
            <label>End date
              <input type="date" value={form.endDate} min={form.startDate || today} onChange={set("endDate")} />
            </label>
            <label>Venue *
              <input value={form.venue} onChange={set("venue")} required maxLength={200} placeholder="e.g. Ravindra Bhavan" />
            </label>
            <label>City *
              <input value={form.city} onChange={set("city")} required maxLength={100} placeholder="or Online" />
            </label>
          </div>
        </section>

        <section className="evp-card">
          <h2>3. Tickets &amp; description</h2>
          <label className="evp-check">
            <input type="checkbox" checked={form.isFree} onChange={set("isFree")} /> This is a free event
          </label>
          {!form.isFree && (
            <label>Ticket price in ₹ (optional)
              <input type="number" min={0} max={10000000} value={form.price} onChange={set("price")} />
            </label>
          )}
          <label>About the event
            <textarea rows={5} value={form.description} onChange={set("description")} maxLength={2000} placeholder="Programme, artists, timings, anything visitors should know" />
          </label>
        </section>

        <div className="evp-actions">
          <button type="button" className="evp-btn light" onClick={() => navigate("/events")}>Cancel</button>
          <button className="evp-btn dark" disabled={busy}>{busy ? "Sending..." : "Send for review"}</button>
        </div>
      </form>
    </Shell>
  );
}
