import React from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import {
  MapPin,
  CircleHelp,
  UserRound,
  ChevronDown,
  CalendarDays,
  Trophy,
  GraduationCap,
  UsersRound,
  BookOpen,
  Handshake,
  Layers,
  Mail,
  Phone,
  Menu,
  X
} from "lucide-react";

import EventsPage from "./EventsPage";
import ArtistsPage from "./ArtistsPage";
import DanceFormsPage from "./DanceFormsPage";
import DanceFormDetailPage from "./DanceFormDetailPage";

import "./App.css";

// Eight Indian classical dance forms (images live in public/images/dance/)
const danceForms = [
  { name: "Bharatanatyam", image: "/images/dance/bharatanatyam.png" },
  { name: "Kathak", image: "/images/dance/kathak.png" },
  { name: "Kuchipudi", image: "/images/dance/kuchipudi.png" },
  { name: "Odissi", image: "/images/dance/odissi.png" },
  { name: "Kathakali", image: "/images/dance/kathakali.png" },
  { name: "Mohiniyattam", image: "/images/dance/mohiniyattam.png" },
  { name: "Manipuri", image: "/images/dance/manipuri.png" },
  { name: "Sattriya", image: "/images/dance/sattriya.png" }
];

// Upcoming events (images live in public/images/sections/)
const events = [
  {
    type: "Festival",
    title: "Classical Dance Festival 2027",
    date: "Mar 14 – Mar 16, 2027",
    location: "Kalakshetra Auditorium, Chennai",
    image: "/images/event-festival.png"
  },
  {
    type: "Competition",
    title: "All India Classical Dance Competition",
    date: "Apr 05, 2027",
    location: "Ravindra Bhavan, Bengaluru",
    image: "/images/event-competition.png"
  },
  {
    type: "Workshop",
    title: "Bharatanatyam Masterclass",
    date: "Apr 12 – Apr 13, 2027",
    location: "Nritya Arangam, Hyderabad",
    image: "/images/event-workshop.png"
  }
];

// Learning resources
const learningItems = [
  {
    title: "Performance Videos",
    description: "Watch curated performances and highlights.",
    image: "/images/learn-videos.png"
  },
  {
    title: "Articles & Insights",
    description: "Read about history, techniques and traditions.",
    image: "/images/learn-articles.png"
  },
  {
    title: "Photo Gallery",
    description: "Explore moments from performances and events.",
    image: "/images/learn-gallery.png"
  }
];

// =====================================
// HEADER
// =====================================

function Header() {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <nav className={`main-navigation ${menuOpen ? "open" : ""}`}>
        <a className="nav-logo" href="#home" onClick={closeMenu}>
          <span className="logo-placeholder">LOGO<br />PLACEHOLDER</span>
        </a>

        <div className="nav-links">
          <a className="active" href="#home" onClick={closeMenu}>Home</a>
          <Link to="/dance-forms" onClick={closeMenu}>Dance Forms <ChevronDown size={13} /></Link>
          <Link to="/events" onClick={closeMenu}>Events <ChevronDown size={13} /></Link>
          <Link to="/artists" onClick={closeMenu}>Artists</Link>
          <a href="#academies" onClick={closeMenu}>Academies</a>
          <a href="#marketplace" onClick={closeMenu}>Marketplace <ChevronDown size={13} /></a>
          <a href="#learn" onClick={closeMenu}>Knowledge Centre <ChevronDown size={13} /></a>
        </div>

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
// HERO BANNER
// =====================================

function Hero() {
  return (
    <section className="hero-banner" id="home">
      <img
        src="/images/classical-dance-banner.png"
        alt="Celebrating India's Classical Dance Heritage"
        className="hero-banner-image"
      />
    </section>
  );
}

// =====================================
// QUICK LINKS
// =====================================

function QuickLinks() {
  const items = [
    {
      Icon: CalendarDays,
      title: "Events & Festivals",
      description: <>Performances, celebrations<br />and cultural gatherings</>
    },
    {
      Icon: Trophy,
      title: "Competitions",
      description: <>Participate and showcase<br />your talent</>
    },
    {
      Icon: GraduationCap,
      title: "Workshops & Masterclasses",
      description: <>Learn from renowned experts</>
    },
    {
      Icon: UsersRound,
      title: "Academy Programs",
      description: <>Courses, training<br />and certifications</>
    },
    {
      Icon: BookOpen,
      title: "Dance Heritage",
      description: <>History, traditions<br />and insights</>
    }
  ];

  return (
    <section className="homepage-quick-links">
      {items.map(({ Icon, title, description }) => (
        <div className="quick-link" key={title}>
          <Icon size={34} strokeWidth={2.2} />
          <strong>{title}</strong>
          <span>{description}</span>
        </div>
      ))}
    </section>
  );
}

// =====================================
// DANCE FORMS
// =====================================

function DanceForms() {
  return (
    <section className="homepage-dance-section" id="dance">
      <SectionHeading
        title="The Eight Indian Classical Dance Forms"
        subtitle="Explore the rich heritage, philosophy, technique and cultural significance of India's eight classical dance forms."
      />

      <div className="dance-grid">
        {danceForms.map((dance) => (
          <Link
            className="dance-card"
            key={dance.name}
            to={`/dance-forms/${dance.name.toLowerCase()}`}
          >
            <img src={dance.image} alt={dance.name} loading="lazy" />
            <h3>{dance.name}</h3>
          </Link>
        ))}
      </div>
    </section>
  );
}

// =====================================
// UPCOMING EVENTS
// =====================================

function UpcomingEvents() {
  return (
    <section className="content-section events-section" id="events">
      <SectionHeading
        title="Upcoming Events"
        subtitle="Competitions, performances, festivals, workshops and more from across India."
      />

      <div className="events-grid">
        {events.map((event) => (
          <article className="event-card" key={event.title}>
            <img src={event.image} alt={event.title} loading="lazy" />

            <div className="event-details">
              <span className="event-category">{event.type}</span>

              <h3>{event.title}</h3>

              <p>
                <CalendarDays size={14} />
                <span>{event.date}</span>
              </p>

              <p>
                <MapPin size={14} />
                <span>{event.location}</span>
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

// =====================================
// COMMUNITY
// =====================================

function Community() {
  const items = [
    {
      Icon: GraduationCap,
      title: "Learn with Experts",
      description: <>Gain knowledge and skills<br />from experienced professionals</>
    },
    {
      Icon: UsersRound,
      title: "Showcase Your Talent",
      description: <>Participate in events<br />and competitions</>
    },
    {
      Icon: Handshake,
      title: "Connect & Collaborate",
      description: <>Build meaningful<br />community partnerships</>
    },
    {
      Icon: Layers,
      title: "Explore Knowledge",
      description: <>Access curated resources<br />and learning materials</>
    }
  ];

  return (
    <section className="community-section" id="artists">
      <SectionHeading
        title="A Unified Platform for the Classical Dance Community"
      />

      <div className="community-grid">
        {items.map(({ Icon, title, description }) => (
          <div className="community-item" key={title}>
            <Icon size={34} strokeWidth={2.1} />
            <strong>{title}</strong>
            <span>{description}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

// =====================================
// LEARN AND EXPLORE
// =====================================

function LearnExplore() {
  return (
    <section className="content-section learn-section" id="learn">
      <SectionHeading title="Learn & Explore" />

      <div className="learn-grid">
        {learningItems.map((item) => (
          <article className="learn-card" key={item.title}>
            <img
              src={item.image}
              alt={item.title}
              loading="lazy"
            />

            <div className="learn-card-content">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

// =====================================
// FOOTER
// =====================================

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-content">
        <div className="footer-logo">
          <div className="logo-placeholder">
            LOGO
            <br />
            PLACEHOLDER
          </div>
        </div>

        <div className="footer-column">
          <h4>Quick Links</h4>
          <a href="#home">Home</a>
          <a href="#home">About Us</a>
          <Link to="/dance-forms">Dance Forms</Link>
          <Link to="/events">Events</Link>
        </div>

        <div className="footer-column" id="academies">
          <h4>Explore</h4>
          <Link to="/artists">Artists</Link>
          <a href="#academies">Academies</a>
          <a href="#marketplace">Marketplace</a>
          <a href="#learn">Knowledge Centre</a>
        </div>

        <div className="footer-column">
          <h4>Contact Us</h4>

          <p><MapPin size={15} /> Chennai, Tamil Nadu, India</p>
          <p><Phone size={15} /> +91 98765 43210</p>
          <p><Mail size={15} /> info@domain.com</p>
        </div>

        <div className="footer-column" id="marketplace">
          <h4>Follow Us</h4>

          <div className="social-links">
            <a href="#home" aria-label="YouTube">YT</a>
            <a href="#home" aria-label="Instagram">IG</a>
            <a href="#home" aria-label="Facebook">f</a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026. All Rights Reserved.</span>
        <span>Privacy Policy | Terms of Use | Cancellation & Refunds</span>
      </div>
    </footer>
  );
}

// =====================================
// MAIN HOMEPAGE
// =====================================

function HomePage() {
  return (
    <div className="website">
      <Header />
      <Hero />
      <QuickLinks />
      <DanceForms />
      <UpcomingEvents />
      <Community />
      <LearnExplore />
      <Footer />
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
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/artists" element={<ArtistsPage />} />
        <Route path="/dance-forms" element={<DanceFormsPage />} />
        <Route path="/dance-forms/:slug" element={<DanceFormDetailPage />} />
      </Routes>
    </>
  );
}