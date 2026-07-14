export function isoDay(date = new Date()) {
  return date.toISOString().slice(0, 10); // YYYY-MM-DD
}

export function sameDay(a, b) {
  return isoDay(new Date(a)) === isoDay(new Date(b));
}

export function formatDuration(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s.toString().padStart(2, "0")}s`;
}

export function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function greetingForHour(hour = new Date().getHours()) {
  if (hour < 5) return "Still up, Champ?";
  if (hour < 12) return "Good morning, Champ";
  if (hour < 17) return "Good afternoon, Champ";
  if (hour < 21) return "Good evening, Champ";
  return "Late one, Champ";
}

// Builds a Mon->Sun array of {date, iso, trained} for the current week,
// used by the History calendar strip.
export function currentWeekDays(historyIsoDates) {
  const now = new Date();
  const day = now.getDay(); // 0 = Sun
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset);

  return Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const iso = isoDay(d);
    return {
      date: d,
      iso,
      label: d.toLocaleDateString("en-US", { weekday: "narrow" }),
      dayNum: d.getDate(),
      trained: historyIsoDates.includes(iso),
      isToday: sameDay(d, now),
      isFuture: d > now,
    };
  });
}

// Builds a full month grid (weeks x 7) for the given month for the
// Analytics calendar view.
export function monthGrid(year, month, historyIsoDates) {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // Monday-first
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const iso = isoDay(date);
    cells.push({
      date,
      iso,
      dayNum: d,
      trained: historyIsoDates.includes(iso),
      isToday: sameDay(date, new Date()),
    });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
