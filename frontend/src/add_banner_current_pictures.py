#!/usr/bin/env python3
"""Marketplace banner page: shows the pictures the banner uses now, with a button to copy them into the three boxes.
Run from frontend/src. Safe to run twice (.bak-mqpics)."""
import shutil, sys
p = "AdminApp.jsx"
s = open(p, encoding="utf-8").read()
if "setCur" in s:
    print("Already done."); sys.exit(0)
def rep(a, b):
    global s
    if s.count(a) != 1: sys.exit("Could not find this in AdminApp.jsx: " + a[:70] + "\nApply add_market_banner_page.py first. Nothing changed.")
    s = s.replace(a, b)
rep('''  const [busy, setBusy] = React.useState(false);
  const keys = MB_GROUPS.flatMap(([, f]) => f.map((x) => x[0]));
''', '''  const [busy, setBusy] = React.useState(false);
  const keys = MB_GROUPS.flatMap(([, f]) => f.map((x) => x[0]));
  const [cur, setCur] = React.useState([]);
  React.useEffect(() => {
    call("/content/home")
      .then((d) => setCur(((d.market && d.market.categories) || []).filter((c) => c.imageUrl).slice(0, 3).map((c) => c.imageUrl)))
      .catch(() => {});
  }, [call]);
''')
rep('''{group === "Banner pictures" && <p className="ad-sub">Leave all three empty to use your Marketplace category pictures.</p>}''',
'''{group === "Banner pictures" && (
                <>
                  <p className="ad-sub">Leave all three empty to use your Marketplace category pictures.</p>
                  {cur.length > 0 && !values.market_img1 && !values.market_img2 && !values.market_img3 && (
                    <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", margin: "8px 0 14px" }}>
                      <strong>Showing now:</strong>
                      {cur.map((u, i) => <img key={i} src={u} alt="" style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 8 }} />)}
                      <button type="button" className="ad-btn small" onClick={() => setValues({ ...values, market_img1: cur[0] || "", market_img2: cur[1] || "", market_img3: cur[2] || "" })}>Copy these into the boxes to change them</button>
                    </div>
                  )}
                </>
              )}''')
shutil.copy(p, p + ".bak-mqpics")
open(p, "w", encoding="utf-8").write(s)
print("AdminApp.jsx updated.")
