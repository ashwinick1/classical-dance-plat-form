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
import ArticlesPage, { ArticleDetailPage } from "./ArticlesPage";
import GalleryPage from "./GalleryPage";
import { SubmitArticlePage, SubmitPhotoPage } from "./SubmitCommunityPages";
import VideosPage from "./VideosPage";
import SubmitVideoPage from "./SubmitVideoPage";
import JoinArtistPage from "./JoinArtistPage";
import DanceFormsPage from "./DanceFormsPage";
import DanceFormDetailPage from "./DanceFormDetailPage";
import AcademiesPage from "./AcademiesPage";
import LoginPage from "./LoginPage";
import AdminApp from "./AdminApp";
import { AuthProvider, useAuth } from "./AuthContext";
import { api } from "./api";
import { SiteThemeProvider, SiteLogo } from "./SiteTheme";
import { LearnCard } from "./LearnVideo";
import { MenuLinks } from "./SiteMenu";
import { HOME_DEFAULTS, HOME_TEXT } from "./homeDefaults";
import MarketplacePage from "./MarketplacePage";
import { AccountPage } from "./Account";
import { CartPage, CheckoutPage, MyOrdersPage, ProductPage, WishlistPage, CategoryPage } from "./Shop";
import HomeMarketplace from "./HomeMarketplace";
import VendorDashboard from "./VendorDashboard";
import SiteFooter from "./SiteFooter";
import { useHomeLayout, layoutOrder, CustomSection, HlButton } from "./HomeLayout";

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
          <MenuLinks variant="home" onNavigate={closeMenu} />
        </div>

        {user ? (
        <button type="button" className="nav-login" onClick={() => { closeMenu(); navigate("/account"); }}>
  <span className="nav-login-icon"><UserRound size={18} /></span>
  <span className="nav-login-text">{(user?.name || "User").trim().split(/\s+/)[0]}</span>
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
      {(current.heading || current.text || current.buttonText) && (
        <div className={`hero-overlay ${current.textAlign || "left"} ${current.textTone || "light"}`} style={/^#[0-9a-fA-F]{6}$/.test(current.textColor || "") ? { color: current.textColor, textShadow: "none" } : undefined}>
          <div className="hero-overlay-inner">
            {current.heading && <h2 style={current.headingSize ? { fontSize: `min(${current.headingSize}px, 9vw)` } : undefined}>{current.heading}</h2>}
            {current.text && <p style={current.textSize ? { fontSize: `min(${current.textSize}px, 5.5vw)` } : undefined}>{current.text}</p>}
            <HlButton text={current.buttonText} url={current.buttonUrl} kind="primary" />
          </div>
        </div>
      )}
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
          <LearnCard key={item.id} item={item} Wrap={Wrap} />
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
  const layout = useHomeLayout();
  const sec = content?.sections || {};
  const builtin = content ? {
    hero: <Hero banners={content.banners || []} />,
    quick_links: <QuickLinks items={sec.QUICK_LINK || []} />,
    marketplace: <HomeMarketplace market={content.market} settings={content.settings} />,
    dance_forms: <DanceForms items={sec.DANCE_FORM || []} content={content} />,
    events: <UpcomingEvents events={content.events || []} content={content} />,
    community: <Community items={sec.COMMUNITY || []} content={content} />,
    learn: <LearnExplore items={sec.LEARN || []} content={content} />,
  } : {};

  return (
    <div className="website">
      <Header />
      {content && layout && (
        <>
          {layoutOrder(layout).map((sc) =>
            sc.type === "BUILTIN"
              ? <React.Fragment key={sc.id}>{builtin[sc.builtinKey] || null}</React.Fragment>
              : <CustomSection key={sc.id} s={sc} />
          )}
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
        <Route path="/articles" element={<ArticlesPage />} />
        <Route path="/articles/add" element={<SubmitArticlePage />} />
        <Route path="/articles/:id" element={<ArticleDetailPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/gallery/add" element={<SubmitPhotoPage />} />
        <Route path="/videos" element={<VideosPage />} />
        <Route path="/videos/add" element={<SubmitVideoPage />} />
        <Route path="/join-artist" element={<JoinArtistPage />} />
        <Route path="/academies" element={<AcademiesPage />} />
        <Route path="/admin/*" element={<AdminApp />} />
        <Route path="/login" element={<LoginPage start="login" />} />
        <Route path="/register" element={<LoginPage start="register" />} />
        <Route path="/reset-password" element={<LoginPage start="reset" />} />
        <Route path="/marketplace" element={<MarketplacePage />} />
        <Route path="/marketplace/product/:id" element={<ProductPage />} />
        <Route path="/marketplace/category/:id" element={<CategoryPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/account/:tab" element={<AccountPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/my-orders" element={<MyOrdersPage />} />
        <Route path="/dashboard/*" element={<VendorDashboard />} />
        <Route path="/dance-forms" element={<DanceFormsPage />} />
        <Route path="/dance-forms/:slug" element={<DanceFormDetailPage />} />
      </Routes>
      </SiteThemeProvider>
    </AuthProvider>
  );
}