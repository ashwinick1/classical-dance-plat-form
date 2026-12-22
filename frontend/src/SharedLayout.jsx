import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { DANCE_FORMS } from "./danceFormsData";
import { useAuth } from "./AuthContext";
import { SiteLogo } from "./SiteTheme";
import {
  Search,
  Bell,
  UserRound,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Flower2
} from "lucide-react";

/* Shared header, hero and category bar used by the Events and Artists pages.
   Styles live in EventsPage.css (classes starting with ev-). */

export function PageHeader({ active }) {
  const [open, setOpen] = React.useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const close = () => setOpen(false);
  const cls = (name) => (active === name ? "active" : undefined);

  return (
    <header className="ev-header">
      <nav className={`ev-nav ${open ? "open" : ""}`}>
        <Link to="/" className="ev-brand" onClick={close}>
          <SiteLogo />
        </Link>

        <div className="ev-nav-links">
          <Link className={cls("home")} to="/" onClick={close}>Home</Link>
          <div className="ev-dropdown">
            <Link className={cls("dance")} to="/dance-forms" onClick={close}>
              Dance Forms <ChevronDown size={14} />
            </Link>
            <div className="ev-dropdown-menu">
              {DANCE_FORMS.map((d) => (
                <Link key={d.slug} to={`/dance-forms/${d.slug}`} onClick={close}>
                  {d.name}
                </Link>
              ))}
            </div>
          </div>
          <Link className={cls("events")} to="/events" onClick={close}>Events</Link>
          <Link className={cls("artists")} to="/artists" onClick={close}>Artists</Link>
          <Link className={cls("academies")} to="/academies" onClick={close}>Academies</Link>
          <Link className={cls("marketplace")} to="/marketplace" onClick={close}>Marketplace</Link>
          {user?.role === "VENDOR" && <Link className={cls("dashboard")} to="/dashboard" onClick={close}>My dashboard</Link>}
          <a href="/#learn" onClick={close}>Knowledge Centre <ChevronDown size={14} /></a>
        </div>

        <div className="ev-nav-actions">
          <button type="button" aria-label="Search"><Search size={20} /></button>
          <button type="button" aria-label="Notifications"><Bell size={20} /></button>
          {user ? (
            <button type="button" className="ev-login" onClick={() => { close(); logout(); navigate("/"); }}>
              <span className="ev-login-icon"><UserRound size={20} /></span>
              {user.name.split(" ")[0]} · Log out
            </button>
          ) : (
            <button type="button" className="ev-login" onClick={() => { close(); navigate("/login"); }}>
              <span className="ev-login-icon"><UserRound size={20} /></span>
              Login / Register
            </button>
          )}
        </div>

        <button
          type="button"
          className="ev-menu-btn"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>
    </header>
  );
}

export function PageHero({ title, lines, flat = false, className = "" }) {
  return (
    <section className={`ev-hero ${flat ? "ev-hero-flat" : ""} ${className}`}>
      <div className="ev-hero-lamp" />
      <div className="ev-hero-dancer" />

      <div className="ev-hero-text">
        <h1>{title}</h1>
        <p>
          {lines.map((line, i) => (
            <React.Fragment key={line}>
              {i > 0 && <br />}
              {line}
            </React.Fragment>
          ))}
        </p>
        <div className="ev-hero-divider">
          <span />
          <Flower2 size={26} strokeWidth={1.5} />
          <span />
        </div>
      </div>
    </section>
  );
}

/* tabs: [{ label, key, Icon }]   cta: { Icon, title, text, href } */
export function CategoryBar({ tabs, activeKey, onSelect, cta }) {
  return (
    <section className="ev-category-wrap">
      <div className="ev-category-bar">
        {tabs.map(({ label, key, Icon }) => (
          <button
            key={label}
            type="button"
            className={`ev-category ${activeKey === key ? "active" : ""}`}
            onClick={() => onSelect(key)}
          >
            <Icon size={34} strokeWidth={1.6} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <a
        className="ev-organize"
        href={cta.href}
        onClick={cta.onClick ? (e) => { e.preventDefault(); cta.onClick(); } : undefined}
      >
        <cta.Icon size={46} strokeWidth={1.5} />
        <span>
          <strong>{cta.title}</strong>
          <small>{cta.text}</small>
        </span>
        <ChevronRight size={22} />
      </a>
    </section>
  );
}
