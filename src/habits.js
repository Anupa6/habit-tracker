// Pure habit logic: no React and no browser APIs, so it is easy to test.
// A habit is { id, name, done: ["YYYY-MM-DD", ...] }.

export const defaultHabits = [
  { id: 1, name: "Commit to GitHub", done: [] },
  { id: 2, name: "30 min React or JavaScript", done: [] },
  { id: 3, name: "One SQL exercise", done: [] },
  { id: 4, name: "One hackathon prep task", done: [] },
  { id: 5, name: "Sleep before midnight", done: [] },
];

// A date as YYYY-MM-DD in local time
export function dayKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function addDays(key, amount) {
  const [y, m, d] = key.split("-").map(Number);
  return dayKey(new Date(y, m - 1, d + amount));
}

export const lastDays = (today, count = 7) =>
  Array.from({ length: count }, (_, i) => addDays(today, i - count + 1));

export function getStreak(done, today) {
  const days = new Set(done);
  // An unticked today does not break the streak yet
  let day = days.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (days.has(day)) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
}

export function getBestStreak(done) {
  let best = 0;
  let current = 0;
  let prev = null;
  for (const day of [...new Set(done)].sort()) {
    current = prev && addDays(prev, 1) === day ? current + 1 : 1;
    best = Math.max(best, current);
    prev = day;
  }
  return best;
}

export function toggleDay(habit, day) {
  const done = habit.done.includes(day)
    ? habit.done.filter((d) => d !== day)
    : [...habit.done, day];
  return { ...habit, done };
}

// Turns saved or imported text into habits. Returns null if it is not a habit list.
export function parseHabits(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!Array.isArray(data)) return null;
  const valid = data.every(
    (h) => h && typeof h.name === "string" && Array.isArray(h.done)
  );
  if (!valid) return null;
  const used = new Set();
  return data.map((h, i) => {
    let id = h.id ?? i + 1;
    while (used.has(id)) id = `${id}-${i}`;
    used.add(id);
    return { ...h, id, done: h.done.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)) };
  });
}
