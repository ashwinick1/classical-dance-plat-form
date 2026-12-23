import React from "react";
import {
  UsersRound,
  PersonStanding,
  GraduationCap,
  Flower2,
  Music,
  Drum,
  Guitar,
  Award,
  Sprout,
  UserPlus,
  Heart,
  Filter,
  MapPin,
  ArrowRight,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

import { useSearchParams } from "react-router-dom";
import { PageHeader, PageHero, CategoryBar } from "./SharedLayout";
import SiteFooter from "./SiteFooter";
import "./EventsPage.css";
import "./ArtistsPage.css";

/* =====================================
   DATA  (images live in public/images/)
===================================== */

const FEATURED = [
  {
    name: "Dr. Padma Subrahmanyam",
    role: ["Bharatanatyam Guru", "& Researcher"],
    image: "/artists/images/featured-1.png"
  },
  {
    name: "Guru Jaikishan Maharaj",
    role: ["Kathak Maestro", "& Choreographer"],
    image: "/images/artists/featured-2.png"
  },
  {
    name: "Sujata Mohapatra",
    role: ["Odissi Dancer", "& Guru"],
    image: "/images/artists/featured-3.png"
  },
  {
    name: "Venkata Rao",
    role: ["Nattuvangam Artist", "& Teacher"],
    image: "/images/artists/artist-4.png"
  },
  {
    name: "Lakshmi Nair",
    role: ["Mohiniyattam Artist", "& Choreographer"],
    image: "/images/artists/artist-5.png"
  }
];

const ARTISTS = [
  { id: 1, name: "Ananya Iyer", role: "Bharatanatyam Dancer", category: "Dancer", dance: "Bharatanatyam", place: "Chennai, Tamil Nadu", region: "Tamil Nadu", years: 12, image: "/images/artists/artist-1.png" },
  { id: 2, name: "Raghav Sharma", role: "Vocalist & Musician", category: "Musician & Vocalist", dance: "All Dance Forms", place: "Delhi", region: "Delhi", years: 18, image: "/images/artists/artist-2.png" },
  { id: 3, name: "Meera Das", role: "Odissi Dancer", category: "Dancer", dance: "Odissi", place: "Bhubaneswar, Odisha", region: "Odisha", years: 9, image: "/images/artists/artist-3.png" },
  { id: 4, name: "Venkata Rao", role: "Nattuvangam Artist", category: "Nattuvangam Artist", dance: "Bharatanatyam", place: "Hyderabad, Telangana", region: "Telangana", years: 25, image: "/images/artists/artist-4.png" },
  { id: 5, name: "Lakshmi Nair", role: "Choreographer & Teacher", category: "Choreographer", dance: "Mohiniyattam", place: "Kochi, Kerala", region: "Kerala", years: 16, image: "/images/artists/artist-5.png" },
  { id: 6, name: "Saieev Kumar", role: "Kathakali Artist", category: "Dancer", dance: "Kathakali", place: "Thrissur, Kerala", region: "Kerala", years: 22, image: "/images/artists/artist-6.png" },
  { id: 7, name: "Kavita Menon", role: "Kuchipudi Dancer", category: "Dancer", dance: "Kuchipudi", place: "Hyderabad, Telangana", region: "Telangana", years: 7, image: "/images/artists/artist-1.png" },
  { id: 8, name: "Rahul Verma", role: "Tabla Accompanist", category: "Accompanist", dance: "Kathak", place: "Delhi", region: "Delhi", years: 14, image: "/images/artists/artist-2.png" },
  { id: 9, name: "Anita Devi", role: "Manipuri Guru", category: "Guru & Teacher", dance: "Manipuri", place: "Imphal, Manipur", region: "Manipur", years: 30, image: "/images/artists/artist-3.png" }
];

const DANCE_FORMS = [
  "Bharatanatyam",
  "Kathak",
  "Kuchipudi",
  "Odissi",
  "Kathakali",
  "Mohiniyattam",
  "Manipuri",
  "Sattriya"
];

const CATEGORIES = [
  "Dancer",
  "Guru & Teacher",
  "Choreographer",
  "Musician & Vocalist",
  "Nattuvangam Artist",
  "Accompanist",
  "Judge & Evaluator",
  "Emerging Artist"
];

const REGIONS = Array.from(new Set(ARTISTS.map((a) => a.region))).sort();

const CATEGORY_TABS = [
  { label: "All Artists", key: "", Icon: UsersRound },
  { label: "Dancers", key: "Dancer", Icon: PersonStanding },
  { label: "Gurus & Teachers", key: "Guru & Teacher", Icon: GraduationCap },
  { label: "Choreographers", key: "Choreographer", Icon: Flower2 },
  { label: "Musicians & Vocalists", key: "Musician & Vocalist", Icon: Music },
  { label: "Nattuvangam Artists", key: "Nattuvangam Artist", Icon: Drum },
  { label: "Accompanists", key: "Accompanist", Icon: Guitar },
  { label: "Judges & Evaluators", key: "Judge & Evaluator", Icon: Award },
  { label: "Emerging Artists", key: "Emerging Artist", Icon: Sprout }
];

const EXPLORE_TABS = [
  { label: "All", key: "" },
  { label: "Dancers", key: "Dancer" },
  { label: "Gurus & Teachers", key: "Guru & Teacher" },
  { label: "Choreographers", key: "Choreographer" },
  { label: "Musicians & Vocalists", key: "Musician & Vocalist" },
  { label: "Nattuvangam", key: "Nattuvangam Artist" },
  { label: "Accompanists", key: "Accompanist" }
];

const EXPERIENCE = [
  { id: "0-5", label: "0 – 5 Years", test: (y) => y <= 5 },
  { id: "6-10", label: "6 – 10 Years", test: (y) => y >= 6 && y <= 10 },
  { id: "11-20", label: "11 – 20 Years", test: (y) => y >= 11 && y <= 20 },
  { id: "21+", label: "20+ Years", test: (y) => y >= 21 }
];

const EMPTY_FILTERS = { dance: "", category: "", region: "", experience: [] };
const PAGE_SIZE = 6;
const VISIBLE_FEATURED = 3;

function matches(artist, f) {
  if (f.dance && artist.dance !== f.dance && artist.dance !== "All Dance Forms") return false;
  if (f.category && artist.category !== f.category) return false;
  if (f.region && artist.region !== f.region) return false;
  if (f.experience.length > 0) {
    const ok = EXPERIENCE.some((e) => f.experience.includes(e.id) && e.test(artist.years));
    if (!ok) return false;
  }
  return true;
}

/* =====================================
   FILTER PANEL
===================================== */

function FilterPanel({ draft, setDraft, onApply, onClear }) {
  const toggleExperience = (id) => {
    const has = draft.experience.includes(id);
    setDraft({
      ...draft,
      experience: has
        ? draft.experience.filter((x) => x !== id)
        : [...draft.experience, id]
    });
  };

  return (
    <aside className="ev-filter">
      <h2>
        <Filter size={26} strokeWidth={1.6} /> Filter Artists
      </h2>

      <label htmlFor="a-dance">Dance Form</label>
      <select
        id="a-dance"
        value={draft.dance}
        onChange={(e) => setDraft({ ...draft, dance: e.target.value })}
      >
        <option value="">All Dance Forms</option>
        {DANCE_FORMS.map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>

      <label htmlFor="a-cat">Artist Category</label>
      <select
        id="a-cat"
        value={draft.category}
        onChange={(e) => setDraft({ ...draft, category: e.target.value })}
      >
        <option value="">All Categories</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      <label htmlFor="a-loc">Location</label>
      <select
        id="a-loc"
        value={draft.region}
        onChange={(e) => setDraft({ ...draft, region: e.target.value })}
      >
        <option value="">All Locations</option>
        {REGIONS.map((r) => (
          <option key={r} value={r}>{r}</option>
        ))}
      </select>

      <label>Experience</label>
      {EXPERIENCE.map((e) => (
        <label className="ev-check" key={e.id}>
          <input
            type="checkbox"
            checked={draft.experience.includes(e.id)}
            onChange={() => toggleExperience(e.id)}
          />
          <span /> {e.label}
        </label>
      ))}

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
   FEATURED ARTISTS
===================================== */

function Featured() {
  const [start, setStart] = React.useState(0);
  const maxStart = FEATURED.length - VISIBLE_FEATURED;
  const shown = FEATURED.slice(start, start + VISIBLE_FEATURED);

  return (
    <section className="ar-featured">
      <div className="ev-main-head">
        <h2>Featured Artists</h2>
        <a className="ar-view-all" href="#featured">
          View All Featured <ChevronRight size={16} />
        </a>
      </div>

      <div className="ar-carousel">
        <button
          type="button"
          className="ar-arrow ar-arrow-left"
          aria-label="Previous"
          disabled={start === 0}
          onClick={() => setStart(start - 1)}
        >
          <ChevronLeft size={20} />
        </button>

        <div className="ar-featured-grid">
          {shown.map((a) => (
            <article className="ar-featured-card" key={a.name}>
              <div
                className="ar-featured-photo"
                style={{ backgroundImage: `url(${a.image})` }}
                role="img"
                aria-label={a.name}
              />
              <div className="ar-featured-text">
                <Flower2 size={20} strokeWidth={1.5} />
                <h3>{a.name}</h3>
                <p>
                  {a.role[0]}
                  <br />
                  {a.role[1]}
                </p>
              </div>
            </article>
          ))}
        </div>

        <button
          type="button"
          className="ar-arrow ar-arrow-right"
          aria-label="Next"
          disabled={start === maxStart}
          onClick={() => setStart(start + 1)}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="ar-dots">
        {Array.from({ length: maxStart + 1 }, (_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            className={i === start ? "active" : ""}
            onClick={() => setStart(i)}
          />
        ))}
      </div>
    </section>
  );
}

/* =====================================
   ARTIST CARD + PAGINATION
===================================== */

function ArtistCard({ artist, liked, onLike }) {
  return (
    <article className="ar-card">
      <div className="ar-card-photo">
        <img src={artist.image} alt={artist.name} loading="lazy" />
        <button
          type="button"
          className={`ar-heart ${liked ? "liked" : ""}`}
          aria-label={liked ? "Remove from favourites" : "Add to favourites"}
          aria-pressed={liked}
          onClick={onLike}
        >
          <Heart size={20} fill={liked ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="ar-card-body">
        <h3>{artist.name}</h3>
        <p className="ar-role">{artist.role}</p>
        <p className="ar-place">
          <MapPin size={15} /> {artist.place}
        </p>
        <a href="#profile" className="ev-btn ev-btn-light">
          View Profile <ArrowRight size={14} />
        </a>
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
   PAGE
===================================== */

export default function ArtistsPage() {
  const [params] = useSearchParams();
  const presetDance = DANCE_FORMS.includes(params.get("dance")) ? params.get("dance") : "";
  const initial = { ...EMPTY_FILTERS, dance: presetDance };

  const [draft, setDraft] = React.useState(initial);
  const [filters, setFilters] = React.useState(initial);
  const [page, setPage] = React.useState(1);
  const [liked, setLiked] = React.useState([]);

  const applyFilters = () => {
    setFilters(draft);
    setPage(1);
  };

  const clearFilters = () => {
    setDraft(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
    setPage(1);
  };

  const selectCategory = (category) => {
    setDraft((d) => ({ ...d, category }));
    setFilters((f) => ({ ...f, category }));
    setPage(1);
  };

  const toggleLike = (id) =>
    setLiked((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  const visible = ARTISTS.filter((a) => matches(a, filters));
  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const pageItems = visible.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <div className="ev-page ar-page">
      <PageHeader active="artists" />
      <PageHero
        title="Artists"
        lines={[
          "Discover Dancers, Gurus, Choreographers",
          "and other Classical Art Professionals"
        ]}
      />
      <CategoryBar
        tabs={CATEGORY_TABS}
        activeKey={filters.category}
        onSelect={selectCategory}
        cta={{
          Icon: UserPlus,
          title: "Join as an Artist",
          text: "Create your profile, showcase your work and get opportunities",
          href: "#join"
        }}
      />

      <main className="ar-layout">
        <FilterPanel
          draft={draft}
          setDraft={setDraft}
          onApply={applyFilters}
          onClear={clearFilters}
        />

        <div className="ar-main">
          <Featured />

          <section className="ar-explore">
            <div className="ar-explore-head">
              <h2>Explore Artists</h2>

              <div className="ar-tabs" role="tablist">
                {EXPLORE_TABS.map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    role="tab"
                    aria-selected={filters.category === t.key}
                    className={filters.category === t.key ? "active" : ""}
                    onClick={() => selectCategory(t.key)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {pageItems.length === 0 ? (
              <p className="ev-empty">No artists match your filters.</p>
            ) : (
              <div className="ar-grid">
                {pageItems.map((a) => (
                  <ArtistCard
                    key={a.id}
                    artist={a}
                    liked={liked.includes(a.id)}
                    onLike={() => toggleLike(a.id)}
                  />
                ))}
              </div>
            )}

            <Pagination page={current} pages={pages} onChange={setPage} />
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}