import React from "react";
import { Link } from "react-router-dom";
import { PageHeader, PageHero } from "./SharedLayout";
import SiteFooter from "./SiteFooter";
import { api } from "./api";
import { useAuth } from "./AuthContext";
import "./EventsPage.css";
import "./CommunityPages.css";

/* Shared form page for "Write an article" and "Add your photo". Full pages, not pop-ups. */
function useImageUpload(token, onUrl, setError) {
  const [busy, setBusy] = React.useState(false);
  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) { setError("The picture is larger than 3 MB."); return; }
    setBusy(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api("/content/upload", { method: "POST", body: fd, token });
      onUrl(res.url, file.name);
    } catch (err) {
      setError(err.message || "Upload failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  return { busy, pick };
}

function Done({ back, backText, again, message }) {
  return (
    <div className="cm-card cm-done">
      <h2>Thank you, we received it</h2>
      <p>{message}</p>
      <div className="cm-actions">
        <Link className="cm-btn" to={back}>{backText}</Link>
        <button type="button" className="cm-btn light" onClick={again}>Add another</button>
      </div>
    </div>
  );
}

export function SubmitArticlePage() {
  const { user, token } = useAuth();
  const empty = { title: "", summary: "", body: "", category: "", imageUrl: "", name: user?.name || "", email: user?.email || "" };
  const [form, setForm] = React.useState(empty);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const img = useImageUpload(token, (url) => setForm((f) => ({ ...f, imageUrl: url })), setError);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api("/content/article-submissions", { method: "POST", body: form });
      setDone(true);
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err.message || "Could not send your article. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ev-page">
      <PageHeader active="learn" />
      <PageHero title="Write an article" lines={["Share what you know with our community"]} flat />
      <main className="cm-main cm-narrow">
        {done ? (
          <Done back="/articles" backText="Back to articles" message="It will appear in Articles & Insights once our team has checked it." again={() => { setForm({ ...empty, name: form.name, email: form.email }); setDone(false); }} />
        ) : (
          <form className="cm-card" onSubmit={submit}>
            {error && <div className="cm-error" role="alert">{error}</div>}
            <label>Title *<input type="text" value={form.title} onChange={set("title")} maxLength={200} required /></label>
            <label>Short summary<input type="text" value={form.summary} onChange={set("summary")} maxLength={400} placeholder="One or two lines shown on the article card" /></label>
            <label>Article *
              <textarea rows={12} value={form.body} onChange={set("body")} maxLength={20000} required />
              <small>Leave an empty line between paragraphs.</small>
            </label>
            <label>Category<input type="text" value={form.category} onChange={set("category")} maxLength={60} placeholder="For example, History" /></label>
            <div className="cm-label">Cover picture
              {user ? (
                <div className="cm-upload">
                  {form.imageUrl && <img src={form.imageUrl} alt="" />}
                  <label className="cm-btn light">
                    {img.busy ? "Uploading..." : form.imageUrl ? "Change picture" : "Upload picture"}
                    <input type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={img.pick} hidden disabled={img.busy} />
                  </label>
                </div>
              ) : (
                <small><Link to="/login">Log in</Link> to add a cover picture (optional).</small>
              )}
            </div>
            <label>Your name *<input type="text" value={form.name} onChange={set("name")} maxLength={120} required /></label>
            <label>Your email *<input type="email" value={form.email} onChange={set("email")} maxLength={160} required /><small>Only our team sees your email.</small></label>
            <div className="cm-actions">
              <Link className="cm-btn light" to="/articles">Cancel</Link>
              <button className="cm-btn" disabled={busy || img.busy}>{busy ? "Sending..." : "Send article"}</button>
            </div>
          </form>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

export function SubmitPhotoPage() {
  const { user, token } = useAuth();
  const empty = { title: "", caption: "", category: "", imageUrl: "", name: user?.name || "", email: user?.email || "" };
  const [form, setForm] = React.useState(empty);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const img = useImageUpload(token, (url, name) => setForm((f) => ({ ...f, imageUrl: url, title: f.title || name.replace(/\.[^.]+$/, "") })), setError);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.imageUrl) { setError("Please upload a photo."); return; }
    setBusy(true);
    try {
      await api("/content/photo-submissions", { method: "POST", body: form });
      setDone(true);
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err.message || "Could not send your photo. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ev-page">
      <PageHeader active="learn" />
      <PageHero title="Add your photo" lines={["Share a moment from a performance or event"]} flat />
      <main className="cm-main cm-narrow">
        {done ? (
          <Done back="/gallery" backText="Back to gallery" message="It will appear in the Photo Gallery once our team has checked it." again={() => { setForm({ ...empty, name: form.name, email: form.email }); setDone(false); }} />
        ) : !user ? (
          <div className="cm-card">
            <p>Please <Link to="/login">log in</Link> to upload a photo.</p>
            <div className="cm-actions"><Link className="cm-btn" to="/login">Log in</Link></div>
          </div>
        ) : (
          <form className="cm-card" onSubmit={submit}>
            {error && <div className="cm-error" role="alert">{error}</div>}
            <div className="cm-label">Photo *
              <div className="cm-upload">
                {form.imageUrl && <img src={form.imageUrl} alt="" />}
                <label className="cm-btn light">
                  {img.busy ? "Uploading..." : form.imageUrl ? "Change photo" : "Upload photo"}
                  <input type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={img.pick} hidden disabled={img.busy} />
                </label>
                <small>PNG, JPG, GIF or WEBP, up to 3 MB.</small>
              </div>
            </div>
            <label>Title *<input type="text" value={form.title} onChange={set("title")} maxLength={200} required /></label>
            <label>Caption<input type="text" value={form.caption} onChange={set("caption")} maxLength={300} placeholder="Who, where and when" /></label>
            <label>Category<input type="text" value={form.category} onChange={set("category")} maxLength={60} placeholder="For example, Bharatanatyam" /></label>
            <label>Your name *<input type="text" value={form.name} onChange={set("name")} maxLength={120} required /></label>
            <label>Your email *<input type="email" value={form.email} onChange={set("email")} maxLength={160} required /><small>Only our team sees your email.</small></label>
            <div className="cm-actions">
              <Link className="cm-btn light" to="/gallery">Cancel</Link>
              <button className="cm-btn" disabled={busy || img.busy}>{busy ? "Sending..." : "Send photo"}</button>
            </div>
          </form>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
