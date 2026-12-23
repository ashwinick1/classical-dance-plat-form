"""Makes the live website load uploaded pictures from the backend.
Run from the frontend folder (the one with package.json):  python3 add_uploads_rewrite.py   (safe to run twice)"""
import json, os
p = "vercel.json"
d = json.load(open(p)) if os.path.exists(p) else {}
rule = {"source": "/uploads/:path*", "destination": "https://classical-dance-plat-form-backend.vercel.app/api/uploads/:path*"}
rw = d.setdefault("rewrites", [])
if any(r.get("source") == rule["source"] for r in rw):
    print("Already applied - nothing to do.")
else:
    rw.insert(0, rule)   # must come before the "send everything to index.html" rule
    json.dump(d, open(p, "w"), indent=2); open(p, "a").write("\n")
    print("Done. vercel.json now has:"); print(json.dumps(d, indent=2))
