import type { Event } from "./types";

function parseYmdLocal(ymd: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (!y || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return new Date(y, mo - 1, d);
}

function startOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function endOfLocalDay(d: Date): Date {
  const x = startOfLocalDay(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

function eventDateRange(event: Event): { start: Date; end: Date } {
  const s = parseYmdLocal(event.startDate);
  if (!s) {
    return {
      start: new Date(0),
      end: new Date(0),
    };
  }
  const endYmd = event.endDate ?? event.startDate;
  const e = parseYmdLocal(endYmd) ?? s;
  return { start: startOfLocalDay(s), end: endOfLocalDay(e) };
}

function rangesOverlap(
  a0: Date,
  a1: Date,
  b0: Date,
  b1: Date,
): boolean {
  return a0 <= b1 && b0 <= a1;
}

/** True if the event occurs on the user's local calendar day. */
export function isHappeningToday(
  event: Event,
  now: Date = new Date(),
): boolean {
  const { start, end } = eventDateRange(event);
  const day = startOfLocalDay(now);
  const dayEnd = endOfLocalDay(now);
  return rangesOverlap(start, end, day, dayEnd);
}

/**
 * Weekend = Saturday–Sunday (local). Chooses the weekend that contains `now`
 * if `now` is Sat/Sun; otherwise the **next** Sat–Sun pair (Fri points forward).
 */
export function isHappeningThisWeekend(
  event: Event,
  now: Date = new Date(),
): boolean {
  const { start, end } = eventDateRange(event);
  const dow = now.getDay(); // 0 Sun … 6 Sat
  let saturday: Date;
  if (dow === 6) {
    saturday = startOfLocalDay(now);
  } else if (dow === 0) {
    const sun = startOfLocalDay(now);
    saturday = new Date(sun);
    saturday.setDate(sun.getDate() - 1);
  } else {
    const delta = 6 - dow;
    saturday = startOfLocalDay(now);
    saturday.setDate(saturday.getDate() + delta);
  }
  const sunday = new Date(saturday);
  sunday.setDate(saturday.getDate() + 1);
  const w0 = startOfLocalDay(saturday);
  const w1 = endOfLocalDay(sunday);
  return rangesOverlap(start, end, w0, w1);
}

export function getEventsNearPlace(
  events: readonly Event[],
  placeId: string,
): Event[] {
  return events.filter((e) => e.placeId === placeId);
}

/** Haversine distance in km. */
export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function getNearbyEvents(
  events: readonly Event[],
  lat: number,
  lng: number,
  radiusKm: number,
): Event[] {
  return events.filter((e) => haversineKm(lat, lng, e.lat, e.lng) <= radiusKm);
}
