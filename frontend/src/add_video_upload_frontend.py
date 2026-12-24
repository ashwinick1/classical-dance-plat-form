#!/usr/bin/env python3
"""Adds an 'Upload video' button to Admin > Videos. Run from frontend/src. Safe to run twice (.bak-vupload backup)."""
import re, shutil, sys
p = "AdminApp.jsx"
s = open(p, encoding="utf-8").read()
if "function VideoField" in s:
    print("AdminApp.jsx already has the video upload.")
    sys.exit(0)

comp = '''/* ---------------- video field (upload goes straight to Vercel Blob) ---------------- */
function VideoField({ value, onChange }) {
  const call = useCall();
  const [pct, setPct] = React.useState(null);
  const [error, setError] = React.useState("");
  const isFile = /\\.(mp4|webm|mov|m4v)(\\?.*)?$/i.test(value || "");

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!/\\.(mp4|webm|mov|m4v)$/i.test(file.name)) { setError("Choose an MP4, WebM or MOV video."); return; }
    if (file.size > 200 * 1024 * 1024) { setError("This video is larger than 200 MB. Upload it to YouTube and paste the link instead."); return; }
    setError("");
    setPct(0);
    try {
      const { clientToken, pathname } = await call("/admin/video-upload-token", { method: "POST", body: { name: file.name } });
      const blob = await blobPut(pathname, file, {
        access: "public",
        token: clientToken,
        multipart: file.size > 8 * 1024 * 1024,
        onUploadProgress: ({ percentage }) => setPct(Math.round(percentage)),
      });
      onChange(blob.url);
    } catch (err) {
      setError(err.message || "Upload failed.");
    } finally {
      setPct(null);
    }
  };

  return (
    <div className="ad-image" style={{ alignItems: "flex-start" }}>
      {isFile ? <video src={value} controls preload="metadata" style={{ width: 200, borderRadius: 8, background: "#000" }} /> : <div className="ad-noimg">{value ? "Link" : "No video"}</div>}
      <div className="ad-image-side">
        <label className="ad-btn small">
          {pct !== null ? `Uploading ${pct}%...` : isFile ? "Change video" : "Upload video"}
          <input type="file" accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v" onChange={pick} hidden disabled={pct !== null} />
        </label>
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="or paste a YouTube / Vimeo / .mp4 link"
        />
        {error && <div className="ad-alert" role="alert">{error}</div>}
      </div>
    </div>
  );
}

'''
m = "/* ---------------- image field ---------------- */"
if s.count(m) != 1: sys.exit("Could not find the image field marker in AdminApp.jsx. Nothing changed.")
s = s.replace(m, comp + m)

a = '                {f.type === "image" ? (\n                  <ImageField value={values[f.name]} onChange={(v) => set(f.name, v)} />\n'
if s.count(a) != 1: sys.exit("Could not find the image field render in AdminApp.jsx. Nothing changed.")
s = s.replace(a, a + '                ) : f.type === "video" ? (\n                  <VideoField value={values[f.name]} onChange={(v) => set(f.name, v)} />\n')

s, n = re.subn(r'\{ name: "videoUrl", label: "Video link", type: "text", required: true, hint: "[^"]*" \}',
               '{ name: "videoUrl", label: "Video", type: "video", required: true, hint: "Upload a video file (MP4, up to 200 MB) or paste a YouTube / Vimeo link" }', s, count=1)
if n != 1: sys.exit("Could not find the Video link field. Apply the video gallery first (add_videos_frontend.py). Nothing changed.")

m = re.search(r'^import React[^\n]*\n', s, re.M)
if not m: sys.exit("Could not find the React import in AdminApp.jsx. Nothing changed.")
s = s[:m.end()] + 'import { put as blobPut } from "@vercel/blob/client";\n' + s[m.end():]

shutil.copy(p, p + ".bak-vupload")
open(p, "w", encoding="utf-8").write(s)
print("AdminApp.jsx updated.")
