#!/usr/bin/env python3
"""Artists from the backend: patches ArtistsPage.jsx, App.jsx and AdminApp.jsx.
Run from frontend/src:  python3 add_artists_frontend.py      (safe to run twice; keeps .bak-artists backups)"""
import re, shutil, sys

def load(p): return open(p, encoding="utf-8").read()
def save(p, s):
    shutil.copy(p, p + ".bak-artists")
    open(p, "w", encoding="utf-8").write(s)

def sub1(s, pat, rep, what, flags=0):
    s2, n = re.subn(pat, lambda m: rep, s, count=1, flags=flags)
    if n != 1: sys.exit("Could not find %s. Nothing was changed in this file." % what)
    return s2

# ---------------------------------------------------------------- ArtistsPage.jsx
p = "ArtistsPage.jsx"
s = load(p)
if 'api("/content/artists")' in s:
    print("ArtistsPage.jsx already uses the backend.")
else:
    s = sub1(s, r'const FEATURED = \[.*?\n\];\n\nconst ARTISTS = \[.*?\n\];\n\n', '', "the FEATURED / ARTISTS lists", re.S)
    s = sub1(s, r'const REGIONS = Array\.from\(.*?\.sort\(\);\n\n', '''/* "Bharatanatyam Guru & Researcher" is shown on two lines */
function roleLines(role) {
  const [first, ...rest] = String(role || "").split(" & ");
  return [first, rest.length ? "& " + rest.join(" & ") : ""];
}

''', "the REGIONS line", re.S)
    s = sub1(s, r'import SiteFooter from "\./SiteFooter";\n', 'import SiteFooter from "./SiteFooter";\nimport { api } from "./api";\n', "the SiteFooter import")
    s = sub1(s, r'function FilterPanel\(\{ draft, setDraft, onApply, onClear \}\)', 'function FilterPanel({ draft, setDraft, onApply, onClear, regions })', "FilterPanel")
    s = sub1(s, r'\{REGIONS\.map\(', '{regions.map(', "REGIONS.map")
    s = sub1(s, r'function Featured\(\) \{', 'function Featured({ items }) {', "Featured()")
    s = sub1(s, r'const maxStart = FEATURED\.length - VISIBLE_FEATURED;', 'const maxStart = Math.max(0, items.length - VISIBLE_FEATURED);', "maxStart")
    s = sub1(s, r'const shown = FEATURED\.slice\(start, start \+ VISIBLE_FEATURED\);', 'const shown = items.slice(start, start + VISIBLE_FEATURED);\n  if (items.length === 0) return null;', "shown")
    s = sub1(s, r'\{a\.role\[0\]\}\s*<br />\s*\{a\.role\[1\]\}', '{roleLines(a.role)[0]}\n                  <br />\n                  {roleLines(a.role)[1]}', "the featured role lines")
    s = sub1(s, r'style=\{\{ backgroundImage: `url\(\$\{a\.image\}\)` \}\}', 'style={a.image ? { backgroundImage: `url(${a.image})` } : { background: "#efe3c6" }}', "the featured photo")
    s = sub1(s, r'<img src=\{artist\.image\} alt=\{artist\.name\} loading="lazy" />',
             '''{artist.image ? (
          <img src={artist.image} alt={artist.name} loading="lazy" />
        ) : (
          <div style={{ display: "grid", placeItems: "center", height: "100%", minHeight: 200, background: "#efe3c6", color: "#064b4b", fontSize: 54, fontFamily: "Georgia, serif" }}>{(artist.name || "?").charAt(0)}</div>
        )}''', "the artist photo")
    s = sub1(s, r'const \[liked, setLiked\] = React\.useState\(\[\]\);\n',
             '''const [liked, setLiked] = React.useState([]);
  const [data, setData] = React.useState({ artists: [], featured: [], loaded: false, failed: false });

  React.useEffect(() => {
    const withImage = (a) => ({ ...a, image: a.imageUrl || "" });
    api("/content/artists")
      .then((d) => setData({ artists: (d.artists || []).map(withImage), featured: (d.featured || []).map(withImage), loaded: true, failed: false }))
      .catch(() => setData((x) => ({ ...x, loaded: true, failed: true })));
  }, []);

  const regions = Array.from(new Set(data.artists.map((a) => a.region).filter(Boolean))).sort();
''', "the liked state")
    s = sub1(s, r'const visible = ARTISTS\.filter\(', 'const visible = data.artists.filter(', "ARTISTS.filter")
    s = sub1(s, r'<Featured />', '<Featured items={data.featured} />', "<Featured />")
    s = sub1(s, r'<FilterPanel\s+draft=\{draft\}', '<FilterPanel\n          regions={regions}\n          draft={draft}', "<FilterPanel")
    s = sub1(s, r'<p className="ev-empty">No artists match your filters\.</p>',
             '<p className="ev-empty">{!data.loaded ? "Loading artists..." : data.failed ? "Artists could not be loaded. Please try again later." : data.artists.length === 0 ? "No artists have been added yet." : "No artists match your filters."}</p>', "the empty message")
    s = sub1(s, r'href: "#join"', 'href: "/join-artist"', 'the "Join as an Artist" link')
    save(p, s)
    print("ArtistsPage.jsx updated.")

# ---------------------------------------------------------------- App.jsx
p = "App.jsx"
s = load(p)
if "JoinArtistPage" in s:
    print("App.jsx already has the join page.")
else:
    s = sub1(s, r'import ArtistsPage from "\./ArtistsPage";\n', 'import ArtistsPage from "./ArtistsPage";\nimport JoinArtistPage from "./JoinArtistPage";\n', "the ArtistsPage import")
    s = sub1(s, r'(<Route path="/artists" element=\{<ArtistsPage />\} />)', '<Route path="/artists" element={<ArtistsPage />} />\n        <Route path="/join-artist" element={<JoinArtistPage />} />', "the /artists route")
    save(p, s)
    print("App.jsx updated.")

# ---------------------------------------------------------------- AdminApp.jsx
p = "AdminApp.jsx"
s = load(p)
if "ARTIST_CONFIG" in s:
    print("AdminApp.jsx already has artists.")
else:
    cfg = '''const ARTIST_CATEGORIES = ["Dancer", "Guru & Teacher", "Choreographer", "Musician & Vocalist", "Nattuvangam Artist", "Accompanist", "Judge & Evaluator", "Emerging Artist"];
const ARTIST_DANCES = ["All Dance Forms", "Bharatanatyam", "Kathak", "Kuchipudi", "Odissi", "Kathakali", "Mohiniyattam", "Manipuri", "Sattriya"];

const ARTIST_CONFIG = {
  path: "artists", label: "Artists", resource: "artists", single: "artist",
  help: "The artists on the Artists page. Tick 'Featured' to show an artist in the Featured Artists row.",
  imageField: "imageUrl", titleField: "name",
  subFn: (r) => [r.role, r.place, r.isFeatured ? "Featured" : ""].filter(Boolean).join(" · "),
  fields: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "role", label: "Title shown on the card", type: "text", required: true, hint: "e.g. Bharatanatyam Dancer. Use ' & ' to split into two lines on Featured cards" },
    { name: "category", label: "Artist category", type: "select", options: ARTIST_CATEGORIES, default: "Dancer", required: true },
    { name: "dance", label: "Dance form", type: "select", options: ARTIST_DANCES, default: "All Dance Forms", required: true },
    { name: "place", label: "City and state", type: "text", hint: "e.g. Chennai, Tamil Nadu" },
    { name: "region", label: "State (for the Location filter)", type: "text", hint: "e.g. Tamil Nadu" },
    { name: "years", label: "Years of experience", type: "number", empty: true },
    { name: "imageUrl", label: "Picture", type: "image" },
    { name: "isFeatured", label: "Featured", type: "checkbox", hint: "Show in the Featured Artists row" },
    ORDER, ACTIVE,
  ],
};

'''
    s = sub1(s, r'const VENDOR_ICONS = \[', cfg + 'const VENDOR_ICONS = [', "VENDOR_ICONS")

    page = '''/* ---------------- artist requests ---------------- */

function ArtistRequests() {
  const call = useCall();
  const [rows, setRows] = React.useState(null);
  const [error, setError] = React.useState("");
  const [info, setInfo] = React.useState("");

  const load = React.useCallback(() => {
    setError("");
    return call("/admin/content/artistRequests").then((d) => setRows(d.items)).catch((e) => setError(e.message));
  }, [call]);
  React.useEffect(() => { load(); }, [load]);

  const approve = async (r) => {
    setInfo("");
    try {
      await call(`/admin/artist-requests/${r.id}/approve`, { method: "POST" });
      setInfo(`${r.name} was added to Artists as a hidden profile. Open Artists, check it and tick "Show on website".`);
      await load();
    } catch (e) { setError(e.message); }
  };
  const reject = async (r) => {
    try { await call(`/admin/content/artistRequests/${r.id}`, { method: "PUT", body: { status: "REJECTED" } }); await load(); }
    catch (e) { setError(e.message); }
  };
  const remove = async (r) => {
    if (!window.confirm("Delete this request? This cannot be undone.")) return;
    try { await call(`/admin/content/artistRequests/${r.id}`, { method: "DELETE" }); await load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <>
      <h1 className="ad-h1">Artist requests</h1>
      <p className="ad-sub">Profiles sent from the "Join as an Artist" form. Use "Add to Artists" to make a hidden profile, then check it and switch it on in Artists.</p>
      {error && <div className="ad-alert">{error}</div>}
      {info && <div className="ad-ok">{info}</div>}
      {rows === null && !error && <p className="ad-sub">Loading...</p>}
      {rows && rows.length === 0 && <div className="ad-empty">Nothing here yet.</div>}
      {rows && rows.length > 0 && (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr><th>Received</th><th>Artist</th><th>Details</th><th>Status</th><th /></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{fmtDateTime(r.createdAt)}</td>
                  <td>
                    {r.imageUrl && <img className="ad-thumb" src={r.imageUrl} alt="" style={{ float: "right", marginLeft: 10 }} />}
                    <strong>{r.name}</strong>
                    <div className="ad-subtext">{r.email}</div>
                    <div className="ad-subtext">{r.phone}</div>
                  </td>
                  <td>
                    <div>{r.category}{r.dance ? ` · ${r.dance}` : ""}</div>
                    <div className="ad-subtext">{r.place} · {r.years} years</div>
                    {r.link && <div className="ad-subtext"><a href={r.link} target="_blank" rel="noreferrer">{r.link}</a></div>}
                    {r.about && <div className="ad-subtext">{r.about}</div>}
                  </td>
                  <td><strong>{r.status === "APPROVED" ? "Added" : r.status === "REJECTED" ? "Rejected" : "New"}</strong></td>
                  <td className="ad-row-actions">
                    {r.status === "NEW" && <button type="button" className="ad-btn small" onClick={() => approve(r)}>Add to Artists</button>}
                    {r.status === "NEW" && <button type="button" className="ad-btn small" onClick={() => reject(r)}>Reject</button>}
                    <button type="button" className="ad-btn small danger" onClick={() => remove(r)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

'''
    s = sub1(s, r'/\* -+ dashboard -+ \*/', page + "/* ---------------- dashboard ---------------- */", "the dashboard marker")
    s = sub1(s, r'( *)<span className="ad-group">Marketplace</span>\n',
             '          <span className="ad-group">Artists</span>\n          <NavLink to="/admin/artists" end>Artists</NavLink>\n          <NavLink to="/admin/artist-requests">Artist requests</NavLink>\n          <span className="ad-group">Marketplace</span>\n', "the Marketplace menu heading")
    s = sub1(s, r'\[\.\.\.SECTIONS, \.\.\.MARKET_CONFIGS, EVENT_CATEGORY_CONFIG\]\.flatMap', '[...SECTIONS, ...MARKET_CONFIGS, EVENT_CATEGORY_CONFIG, ARTIST_CONFIG].flatMap', "the routes list")
    s = sub1(s, r'( *)<Route path="event-categories"', '        <Route path="artists" element={<Manager key="artists" cfg={ARTIST_CONFIG} />} />\n        <Route path="artist-requests" element={<ArtistRequests />} />\n        <Route path="event-categories"', "the event-categories route")
    save(p, s)
    print("AdminApp.jsx updated.")
print("Done.")
