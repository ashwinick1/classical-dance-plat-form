/* Small helpers shared by the Events features (admin + public). */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const md = (d: Date) => `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2, '0')}`;
const ymd = (d: Date) => d.toISOString().slice(0, 10);

/** "Mar 14 – Mar 16, 2027" or "Apr 05, 2027" (dates are stored as UTC midnight). */
export function dateLabel(start: Date, end?: Date | null): string {
  if (!end || ymd(end) === ymd(start)) return `${md(start)}, ${start.getUTCFullYear()}`;
  return `${md(start)} – ${md(end)}, ${end.getUTCFullYear()}`;
}

/** "Kalakshetra Auditorium, Chennai" (no city shown for online events). */
export function placeLabel(venue?: string | null, city?: string | null): string {
  const v = (venue || '').trim();
  const c = (city || '').trim();
  return c && c.toLowerCase() !== 'online' ? (v ? `${v}, ${c}` : c) : v || c;
}

/** Midnight (UTC) of today, so an event stays "upcoming/ongoing" for its whole last day. */
export function startOfToday(): Date {
  return new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`);
}
