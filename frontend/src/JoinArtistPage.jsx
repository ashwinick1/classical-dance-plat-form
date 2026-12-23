import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, Check } from "lucide-react";
import { api } from "./api";
import { useAuth } from "./AuthContext";
import { PageHeader } from "./SharedLayout";
import SiteFooter from "./SiteFooter";
import "./EventsPage.css";
import "./EventPages.css";

const CATEGORIES = [
  "Dancer", "Guru & Teacher", "Choreographer", "Musician & Vocalist",
  "Nattuvangam Artist", "Accompanist", "Judge & Evaluator", "Emerging Artist"
];
const DANCE_FORMS = [
  "Bharatanatyam", "Kathak", "Kuchipudi", "Odissi", "Kathakali", "Mohiniyattam", "Manipuri", "Sattriya"
];

function Shell({ children }) {
  return (
    <div className="ev-page evp-page">
      <PageHeader active="artists" />
      <main className="evp-main">
        <nav className="evp-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link> <ChevronRight size={14} />
          <Link to="/artists">Artists</Link> <ChevronRight size={14} />
          <span>Join as an Artist</span>
        </nav>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

/* "Join as an Artist" form at /join-artist. Our team reviews every profile before it is shown. */
export default function JoinArtistPage() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = React.useState({
    name: "", email: "", phone: "", category: "", dance: "", place: "", years: "", about: "", link: "", imageUrl: ""
  });
  const [uploading, setUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [message, setMessage] = React.useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  React.useEffect(() => { window.scrollTo(0, 0); }, []);
  React.useEffect(() => {
    if (!user) return;
    setForm((f) => ({ ...f, name: f.name || user.name || "", email: f.email || user.email || "", phone: f.phone || user.phone || "" }));
  }, [user]);

  const pickImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadError("");
    if (file.size > 3 * 1024 * 1024) { setUploadError("The picture is larger than 3 MB."); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api("/content/upload", { method: "POST", body: fd, token });
      setForm((f) => ({ ...f, imageUrl: res.url }));
    } catch (err) {
      setUploadError(err.message || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = {
        ...form,
        dance: form.dance || null,
        years: form.years === "" ? null : Number(form.years),
        link: form.link.trim() || null,
        about: form.about.trim() || null,
        imageUrl: form.imageUrl || null
      };
      const res = await api("/content/artist-requests", { method: "POST", body });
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
      <Shell>
        <div className="evp-card evp-center evp-done" role="status">
          <span className="evp-done-icon"><Check size={30} strokeWidth={2.4} /></span>
          <h1>Profile sent</h1>
          <p>{message}</p>
          <Link to="/artists" className="evp-btn dark">Back to artists</Link>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="evp-head">
        <h1>Join as an Artist</h1>
        <p className="evp-muted">Tell us about yourself. Our team reviews your profile and adds it to the Artists page.</p>
      </div>

      <form className="evp-organize evp-form" onSubmit={submit}>
        {error && <div className="evp-error" role="alert">{error}</div>}

        <section className="evp-card">
          <h2>1. Your details</h2>
          <div className="evp-grid">
            <label>Your name *
              <input value={form.name} onChange={set("name")} required minLength={2} maxLength={120} autoComplete="name" />
            </label>
            <label>Email *
              <input type="email" value={form.email} onChange={set("email")} required maxLength={190} autoComplete="email" />
            </label>
            <label>Phone *
              <input type="tel" value={form.phone} onChange={set("phone")} required minLength={7} maxLength={20} autoComplete="tel" />
            </label>
            <label>City and state *
              <input value={form.place} onChange={set("place")} required minLength={2} maxLength={120} placeholder="e.g. Bengaluru, Karnataka" />
            </label>
          </div>
        </section>

        <section className="evp-card">
          <h2>2. Your art</h2>
          <div className="evp-grid">
            <label>I am a *
              <select value={form.category} onChange={set("category")} required>
                <option value="">Choose...</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label>Dance form
              <select value={form.dance} onChange={set("dance")}>
                <option value="">All / not specific</option>
                {DANCE_FORMS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </label>
            <label>Years of experience
              <input type="number" min={0} max={80} value={form.years} onChange={set("years")} />
            </label>
            <label>Website or social link
              <input type="url" value={form.link} onChange={set("link")} maxLength={300} placeholder="https://" />
            </label>
          </div>
          <label>About you
            <textarea rows={5} value={form.about} onChange={set("about")} maxLength={1000} placeholder="Your training, performances, awards and what you teach" />
          </label>
          <div className="evp-image">
            <span className="evp-image-label">Your picture (optional)</span>
            {user ? (
              <div className="evp-image-row">
                {form.imageUrl ? <img src={form.imageUrl} alt="You" /> : <span className="evp-image-empty">No picture</span>}
                <div>
                  <label className="evp-btn light evp-upload">
                    {uploading ? "Uploading..." : form.imageUrl ? "Change picture" : "Upload picture"}
                    <input type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={pickImage} disabled={uploading} hidden />
                  </label>
                  {form.imageUrl && (
                    <button type="button" className="evp-link" onClick={() => setForm((f) => ({ ...f, imageUrl: "" }))}>Remove</button>
                  )}
                  <small>PNG, JPG, GIF or WEBP, up to 3 MB.</small>
                </div>
              </div>
            ) : (
              <p className="evp-muted">To add a picture, please <Link to="/login">log in</Link> first. You can also send your profile without one.</p>
            )}
            {uploadError && <div className="evp-error" role="alert">{uploadError}</div>}
          </div>
        </section>

        <div className="evp-actions">
          <button type="button" className="evp-btn light" onClick={() => navigate("/artists")}>Cancel</button>
          <button className="evp-btn dark" disabled={busy}>{busy ? "Sending..." : "Send for review"}</button>
        </div>
      </form>
    </Shell>
  );
}
