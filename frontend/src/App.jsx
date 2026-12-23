import React from "react";
import { Routes, Route, Link, useLocation, useNavigate } from "react-router-dom";
import {
  MapPin, UserRound, ChevronDown, CalendarDays, Trophy, GraduationCap, UsersRound, BookOpen,
  Handshake, Layers, Menu, X, Music, Star, Heart, Globe, Award, Ticket, Video, Mic, Sparkles,
  Palette, ShoppingBag, Users, Image as ImageIcon
} from "lucide-react";

import EventsPage from "./EventsPage";
import { EventDetailPage, OrganizeEventPage } from "./EventPages";
import ArtistsPage from "./ArtistsPage";
import JoinArtistPage from "./JoinArtistPage";
import DanceFormsPage from "./DanceFormsPage";
import DanceFormDetailPage from "./DanceFormDetailPage";
import AcademiesPage from "./AcademiesPage";
import LoginPage from "./LoginPage";
import AdminApp from "./AdminApp";
import { AuthProvider, useAuth } from "./AuthContext";
import { api } from "./api";
import { SiteThemeProvider, SiteLogo } from "./SiteTheme";
import { HOME_DEFAULTS, HOME_TEXT } from "./homeDefaults";
import MarketplacePage from "./MarketplacePage";
import HomeMarketplace from "./HomeMarketplace";
import VendorDashboard from "./VendorDashboard";
import SiteFooter from "./SiteFooter";

import "./App.css";
import "./HomeDynamic.css";

// Icon names the admin can choose from (keep in sync with ICON_NAMES in AdminApp.jsx)
const ICONS = {
  CalendarDays, Trophy, GraduationCap, UsersRound, BookOpen, Handshake, Layers, Music, Star, Heart,
  Globe, Award, Ticket, Video, Mic, Sparkles, Palette, ShoppingBag, Users, MapPin, Image: ImageIcon
};
const iconFor = (name) => ICONS[name] || Sparkles;

// Text with line breaks: "a\nb" -> a<br/>b
function Lines({ text }) {
  const parts = String(text || "").split("\n");
  return parts.map((p, i) => (
    <React.Fragment key={i}>{i > 0 && <br />}{p}</React.Fragment>
  ));
}

// A card that becomes a link only when the admin gave it a link
function Wrap({ to, className, children }) {
  if (!to) return <div className={className}>{children}</div>;
  if (to.startsWith("/")) return <Link className={className} to={to}>{children}</Link>;
  return <a className={className} href={to} target="_blank" rel="noopener noreferrer">{children}</a>;
}

// Loads the home page content from the backend (managed in the admin panel).
// If the backend cannot be reached, the built-in defaults are shown instead.
function useHomeContent() {
  const [content, setContent] = React.useState(null);
  React.useEffect(() => {
    let cancelled = false;
    api("/content/home")
      .then((d) => { if (!cancelled) setContent(d); })
      .catch(() => { if (!cancelled) setContent(HOME_DEFAULTS); });
    return () => { cancelled = true; };
  }, []);
  return content;
}

const text = (c, key) => c.settings?.[key] || HOME_TEXT[key];

// =====================================
// HEADER
// =====================================

function Header() {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <nav className={`main-navigation ${menuOpen ? "open" : ""}`}>
        <a className="nav-logo" href="#home" onClick={closeMenu}>
          <SiteLogo />
        </a>

        <div className="nav-links">
          <a className="active" href="#home" onClick={closeMenu}>Home</a>
          <Link to="/dance-forms" onClick={closeMenu}>Dance Forms <ChevronDown size={13} /></Link>
          <Link to="/events" onClick={closeMenu}>Events <ChevronDown size={13} /></Link>
          <Link to="/artists" onClick={closeMenu}>Artists</Link>
          <Link to="/academies" onClick={closeMenu}>Academies</Link>
          <Link to="/marketplace" onClick={closeMenu}>Marketplace <ChevronDown size={13} /></Link>
          <a href="#learn" onClick={closeMenu}>Knowledge Centre <ChevronDown size={13} /></a>
          {user?.role === "ADMIN" && <Link to="/admin" onClick={closeMenu}>Admin Panel</Link>}
          {user?.role === "VENDOR" && <Link to="/dashboard" onClick={closeMenu}>My dashboard</Link>}
        </div>

        {user ? (
          <button type="button" className="nav-login" onClick={() => { closeMenu(); logout(); }}>
            <span className="nav-login-icon"><UserRound size={18} /></span>
            <span className="nav-login-text">{user.name.split(" ")[0]} · Log out</span>
          </button>
        ) : (
          <button type="button" className="nav-login" onClick={() => { closeMenu(); navigate("/login"); }}>
            <span className="nav-login-icon"><UserRound size={18} /></span>
            <span className="nav-login-text">Login / Register</span>
          </button>
        )}

        <button
          type="button"
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </nav>
    </header>
  );
}

// =====================================
// SECTION HEADING
// =====================================

function SectionHeading({ title, subtitle }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>

      <div className="heading-decoration">
        <span></span>
        ✿
        <span></span>
      </div>

      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}

// =====================================
// HERO BANNER  (one image, or a slideshow when the admin adds several)
// =====================================

function Hero({ banners }) {
  const [index, setIndex] = React.useState(0);
  const count = banners.length;

  React.useEffect(() => {
    if (count < 2) return undefined;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 5000);
    return () => clearInterval(t);
  }, [count]);

  if (count === 0) return <section className="hero-banner hero-empty" id="home" />;
  const current = banners[index % count];
  const image = (
    <img
      src={current.imageUrl}
      alt={current.altText || current.title || "Banner"}
      className="hero-banner-image"
    />
  );

  return (
    <section className="hero-banner" id="home">
      {current.linkUrl ? <Wrap to={current.linkUrl} className="hero-link">{image}</Wrap> : image}
      {count > 1 && (
        <div className="hero-dots">
          {banners.map((b, i) => (
            <button
              type="button"
              key={b.id}
              className={i === index % count ? "on" : ""}
              onClick={() => setIndex(i)}
              aria-label={`Show banner ${i + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

// =====================================
// QUICK LINKS
// =====================================

function QuickLinks({ items }) {
  if (!items.length) return null;
  return (
    <section className="homepage-quick-links">
      {items.map((item) => {
        const Icon = iconFor(item.icon);
        return (
          <Wrap className="quick-link" key={item.id} to={item.linkUrl}>
            <Icon size={34} strokeWidth={2.2} />
            <strong>{item.title}</strong>
            <span><Lines text={item.description} /></span>
          </Wrap>
        );
      })}
    </section>
  );
}

// =====================================
// DANCE FORMS
// =====================================

function DanceForms({ items, content }) {
  if (!items.length) return null;
  return (
    <section className="homepage-dance-section" id="dance">
      <SectionHeading title={text(content, "dance_title")} subtitle={text(content, "dance_subtitle")} />

      <div className="dance-grid">
        {items.map((dance) => (
          <Link
            className="dance-card"
            key={dance.id}
            to={dance.linkUrl && dance.linkUrl.startsWith("/") ? dance.linkUrl : `/dance-forms/${dance.title.toLowerCase()}`}
          >
            <img src={dance.imageUrl} alt={dance.title} loading="lazy" />
            <h3>{dance.title}</h3>
          </Link>
        ))}
      </div>
    </section>
  );
}

// =====================================
// UPCOMING EVENTS
// =====================================

function UpcomingEvents({ events, content }) {
  return (
    <section className="content-section events-section" id="events">
      <SectionHeading title={text(content, "events_title")} subtitle={text(content, "events_subtitle")} />

      {events.length === 0 ? (
        <p className="empty-note">No upcoming events right now. Please check back soon.</p>
      ) : (
        <div className="events-grid">
          {events.map((event) => (
            <Wrap className="event-card" key={event.id} to={event.linkUrl}>
              {event.imageUrl && <img src={event.imageUrl} alt={event.title} loading="lazy" />}

              <div className="event-details">
                <span className="event-category">{event.category}</span>

                <h3>{event.title}</h3>

                <p>
                  <CalendarDays size={14} />
                  <span>{event.dateLabel}</span>
                </p>

                <p>
                  <MapPin size={14} />
                  <span>{event.location}</span>
                </p>
              </div>
            </Wrap>
          ))}
        </div>
      )}
    </section>
  );
}

// =====================================
// COMMUNITY
// =====================================

function Community({ items, content }) {
  if (!items.length) return null;
  return (
    <section className="community-section" id="artists">
      <SectionHeading title={text(content, "community_title")} />

      <div className="community-grid">
        {items.map((item) => {
          const Icon = iconFor(item.icon);
          return (
            <Wrap className="community-item" key={item.id} to={item.linkUrl}>
              <Icon size={34} strokeWidth={2.1} />
              <strong>{item.title}</strong>
              <span><Lines text={item.description} /></span>
            </Wrap>
          );
        })}
      </div>
    </section>
  );
}

// =====================================
// LEARN AND EXPLORE
// =====================================

function LearnExplore({ items, content }) {
  if (!items.length) return null;
  return (
    <section className="content-section learn-section" id="learn">
      <SectionHeading title={text(content, "learn_title")} />

      <div className="learn-grid">
        {items.map((item) => (
          <Wrap className="learn-card" key={item.id} to={item.linkUrl}>
            {item.imageUrl && <img src={item.imageUrl} alt={item.title} loading="lazy" />}

            <div className="learn-card-content">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          </Wrap>
        ))}
      </div>
    </section>
  );
}

// =====================================
// MAIN HOMEPAGE
// =====================================

function HomePage() {
  const content = useHomeContent();
  const sec = content?.sections || {};

  return (
    <div className="website">
      <Header />
      {content && (
        <>
          <Hero banners={content.banners || []} />
          <QuickLinks items={sec.QUICK_LINK || []} />
          <HomeMarketplace market={content.market} settings={content.settings} />
          <DanceForms items={sec.DANCE_FORM || []} content={content} />
          <UpcomingEvents events={content.events || []} content={content} />
          <Community items={sec.COMMUNITY || []} content={content} />
          <LearnExplore items={sec.LEARN || []} content={content} />
        </>
      )}
      <SiteFooter />
    </div>
  );
}

// =====================================
// ROUTES
// =====================================

function ScrollToTop() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <SiteThemeProvider>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/organize" element={<OrganizeEventPage />} />
        <Route path="/events/:id" element={<EventDetailPage />} />
        <Route path="/artists" element={<ArtistsPage />} />
        <Route path="/join-artist" element={<JoinArtistPage />} />
        <Route path="/academies" element={<AcademiesPage />} />
        <Route path="/admin/*" element={<AdminApp />} />
        <Route path="/login" element={<LoginPage start="login" />} />
        <Route path="/register" element={<LoginPage start="register" />} />
        <Route path="/reset-password" element={<LoginPage start="reset" />} />
        <Route path="/marketplace" element={<MarketplacePage />} />
        <Route path="/dashboard/*" element={<VendorDashboard />} />
        <Route path="/dance-forms" element={<DanceFormsPage />} />
        <Route path="/dance-forms/:slug" element={<DanceFormDetailPage />} />
      </Routes>
      </SiteThemeProvider>
    </AuthProvider>
  );
}