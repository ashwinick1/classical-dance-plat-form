#!/usr/bin/env python3
"""Home banner edit page: no picture description / link fields; text size in px and a colour picker.
Run from frontend/src. Safe to run twice (.bak-bstyle)."""
import re, shutil, sys

# ---------- App.jsx (the banner on the website)
p = "App.jsx"
s = open(p, encoding="utf-8").read()
if "current.headingSize" in s:
    print(p, "already done.")
else:
    pairs = [
      ('<div className={`hero-overlay ${current.textAlign || "left"} ${current.textTone || "light"}`}>',
       '<div className={`hero-overlay ${current.textAlign || "left"} ${current.textTone || "light"}`} style={/^#[0-9a-fA-F]{6}$/.test(current.textColor || "") ? { color: current.textColor, textShadow: "none" } : undefined}>'),
      ('{current.heading && <h2>{current.heading}</h2>}',
       '{current.heading && <h2 style={current.headingSize ? { fontSize: `min(${current.headingSize}px, 9vw)` } : undefined}>{current.heading}</h2>}'),
      ('{current.text && <p>{current.text}</p>}',
       '{current.text && <p style={current.textSize ? { fontSize: `min(${current.textSize}px, 5.5vw)` } : undefined}>{current.text}</p>}'),
    ]
    for a, b in pairs:
        if s.count(a) != 1: sys.exit("Could not find this in App.jsx: %s\nApply home-layout first. Nothing changed." % a[:80])
        s = s.replace(a, b)
    shutil.copy(p, p + ".bak-bstyle")
    open(p, "w", encoding="utf-8").write(s)
    print(p, "updated.")

# ---------- AdminApp.jsx (the edit form)
p = "AdminApp.jsx"
s = open(p, encoding="utf-8").read()
if 'name: "headingSize"' in s:
    print(p, "already done.")
else:
    i = s.find('path: "banners"')
    j = s.find("ORDER, ACTIVE", i)
    if i < 0 or j < 0: sys.exit("Could not find the banner form in AdminApp.jsx. Nothing changed.")
    seg = s[i:j]
    seg = re.sub(r'\n[ \t]*\{ name: "altText"[^\n]*', "", seg)
    seg = re.sub(r'\n[ \t]*\{ name: "linkUrl", label: "Link when clicked[^\n]*', "", seg)
    new_rows = ('\n      { name: "headingSize", label: "Heading size (px)", type: "number", empty: true, hint: "For example 48. Leave empty for the normal size." },'
                '\n      { name: "textSize", label: "Text size (px)", type: "number", empty: true, hint: "For example 20. Leave empty for the normal size." },'
                '\n      { name: "textColor", label: "Text colour", type: "color", hint: "Pick any colour. Default = white." },')
    seg, n = re.subn(r'\n[ \t]*\{ name: "textTone"[^\n]*', new_rows, seg)
    if n != 1: sys.exit("Could not find the Text colour row in the banner form. Nothing changed.")
    s = s[:i] + seg + s[j:]
    anchor = ') : f.type === "icon" ? ('
    if s.count(anchor) != 1: sys.exit("Could not find the form field code in AdminApp.jsx. Nothing changed.")
    color = (') : f.type === "color" ? (\n'
             '                  <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>\n'
             '                    <input type="color" aria-label={f.label} value={/^#[0-9a-fA-F]{6}$/.test(values[f.name] || "") ? values[f.name] : "#ffffff"} onChange={(e) => set(f.name, e.target.value)} style={{ width: 56, height: 40, padding: 2 }} />\n'
             '                    <input type="text" value={values[f.name] || ""} placeholder="#ffffff" maxLength={7} onChange={(e) => set(f.name, e.target.value)} style={{ width: 120 }} aria-label={f.label + " code"} />\n'
             '                    {values[f.name] && <button type="button" className="ad-btn small" onClick={() => set(f.name, "")}>Default</button>}\n'
             '                  </div>\n'
             '                ) : f.type === "icon" ? (')
    s = s.replace(anchor, color)
    shutil.copy(p, p + ".bak-bstyle")
    open(p, "w", encoding="utf-8").write(s)
    print(p, "updated.")
