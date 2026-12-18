#!/usr/bin/env python3
"""Adds the two new routes (/events/organize and /events/:id) to frontend/src/App.jsx.
Run once, from frontend/src:   python3 add_event_routes.py     (safe to run twice)"""
import sys
p = "App.jsx"
s = open(p, encoding="utf-8").read()
if "EventDetailPage" in s:
    print("Already added - nothing to do."); sys.exit(0)
imp = 'import { EventDetailPage, OrganizeEventPage } from "./EventPages";\n'
anchor = 'import EventsPage'
i = s.find(anchor)
if i < 0:
    sys.exit("Could not find the EventsPage import in App.jsx")
j = s.find("\n", i) + 1
s = s[:j] + imp + s[j:]
route = '<Route path="/events" element={<EventsPage />} />'
if route not in s:
    sys.exit("Could not find the /events route in App.jsx")
s = s.replace(route, route + '\n        <Route path="/events/organize" element={<OrganizeEventPage />} />\n        <Route path="/events/:id" element={<EventDetailPage />} />')
open(p, "w", encoding="utf-8").write(s)
print("Done. Routes added to App.jsx.")
