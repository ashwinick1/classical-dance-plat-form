import React from "react";
import { Link } from "react-router-dom";
import { PageHeader, PageHero } from "./SharedLayout";
import SiteFooter from "./SiteFooter";
import { api } from "./api";
import { useAuth } from "./AuthContext";
import "./EventsPage.css";
import "./SubmitVideoPage.css";

const EMPTY = { title: "", videoUrl: "", description: "", category: "", name: "", email: "" };

export default function SubmitVideoPage() {
  const { user } = useAuth();
  const [form, setForm] = React.useState({ ...EMPTY, name: user?.name || "", email: user?.email || "" });
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [done, setDone] = React.useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api("/content/video-submissions", { method: "POST", body: { ...form, title: form.title.trim(), videoUrl: form.videoUrl.trim() } });
      setDone(true);
    } catch (err) {
      setError(err.message || "Could not send your video. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ev-page">
      <PageHeader active="learn" />
      <PageHero title="Add your video" lines={["Share a performance with our community"]} flat />
      <main className="sv-main">
        {done ? (
          <div className="sv-card sv-done">
            <h2>Thank you, your video is received</h2>
            <p>It will appear in the gallery once our team has checked it.</p>
            <div className="sv-actions">
              <Link className="sv-btn" to="/videos">Back to videos</Link>
              <button type="button" className="sv-btn light" onClick={() => { setForm({ ...EMPTY, name: form.name, email: form.email }); setDone(false); }}>Add another video</button>
            </div>
          </div>
        ) : (
          <form className="sv-card" onSubmit={submit}>
            <p className="sv-intro">Upload your video to YouTube or Vimeo first (Unlisted is fine), then paste the link here.</p>
            {error && <div className="sv-error" role="alert">{error}</div>}
            <label>Video title *
              <input type="text" value={form.title} onChange={set("title")} maxLength={200} required />
            </label>
            <label>YouTube or Vimeo link *
              <input type="url" value={form.videoUrl} onChange={set("videoUrl")} maxLength={500} placeholder="https://www.youtube.com/watch?v=..." required />
            </label>
            <label>Dance form or category
              <input type="text" value={form.category} onChange={set("category")} maxLength={60} placeholder="For example, Bharatanatyam" />
            </label>
            <label>Short text
              <textarea rows={3} value={form.description} onChange={set("description")} maxLength={600} placeholder="Who is performing, and where or when" />
            </label>
            <label>Your name *
              <input type="text" value={form.name} onChange={set("name")} maxLength={120} required />
            </label>
            <label>Your email *
              <input type="email" value={form.email} onChange={set("email")} maxLength={160} required />
              <small>Only our team sees your email.</small>
            </label>
            <div className="sv-actions">
              <Link className="sv-btn light" to="/videos">Cancel</Link>
              <button className="sv-btn" disabled={busy}>{busy ? "Sending..." : "Send video"}</button>
            </div>
          </form>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
