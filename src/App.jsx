import { useState, useEffect } from "react";

const defaultHabits = [
  { id: 1, name: "Commit to GitHub", done: [] },
  { id: 2, name: "30 min React or JavaScript", done: [] },
  { id: 3, name: "One SQL exercise", done: [] },
  { id: 4, name: "One hackathon prep task", done: [] },
  { id: 5, name: "Sleep before midnight", done: [] },
];

// Today's date as YYYY-MM-DD in your local time
const today = () => new Date().toLocaleDateString("en-CA");

function getStreak(done) {
  let streak = 0;
  const d = new Date();

  if (!done.includes(d.toLocaleDateString("en-CA"))) {
    d.setDate(d.getDate() - 1); // start from yesterday instead
  }

  while (done.includes(d.toLocaleDateString("en-CA"))) {
    streak = streak + 1;
    d.setDate(d.getDate() - 1);
  }

  return streak;
}

function getBestStreak(done) {
  const days = [...done].sort(); // YYYY-MM-DD sorts correctly as text
  let best = 0;
  let current = 0;
  let prev = null;

  for (const day of days) {
    if (prev) {
      const diff = (new Date(day) - new Date(prev)) / 86400000; // ms per day
      current = diff === 1 ? current + 1 : 1;
    } else {
      current = 1;
    }
    if (current > best) best = current;
    prev = day;
  }
  return best;
}

export default function App() {
  const [habits, setHabits] = useState(() => {
    try {
      const saved = localStorage.getItem("habits");
      return saved ? JSON.parse(saved) : defaultHabits;
    } catch {
      return defaultHabits;
    }
  });
  const [name, setName] = useState("");

  // Save to the browser every time habits change
  useEffect(() => {
    localStorage.setItem("habits", JSON.stringify(habits));
  }, [habits]);

  function addHabit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setHabits([...habits, { id: Date.now(), name: trimmed, done: [] }]);
    setName("");
  }

  function toggleToday(id) {
    setHabits(
      habits.map((h) =>
        h.id !== id
          ? h
          : {
              ...h,
              done: h.done.includes(today())
                ? h.done.filter((d) => d !== today())
                : [...h.done, today()],
            }
      )
    );
  }

  function renameHabit(id) {
    const current = habits.find((h) => h.id === id);
    const newName = window.prompt("Rename habit", current.name);
    if (!newName || !newName.trim()) return;
    setHabits(
      habits.map((h) => (h.id === id ? { ...h, name: newName.trim() } : h))
    );
  }

  function deleteHabit(id) {
    if (!window.confirm("Delete this habit and its history?")) return;
    setHabits(habits.filter((h) => h.id !== id));
  }

  const doneToday = habits.filter((h) => h.done.includes(today())).length;

  return (
    <main>
      <h1>Habit Tracker</h1>
      <p>{doneToday} of {habits.length} done today</p>

      <form onSubmit={addHabit}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New habit"
        />
        <button>Add</button>
      </form>

      <ul>
        {habits.map((h) => (
          <li key={h.id}>
            <label>
              <input
                type="checkbox"
                checked={h.done.includes(today())}
                onChange={() => toggleToday(h.id)}
              />
              {h.name}
            </label>
            <span>
              {" "}· {h.done.length} {h.done.length === 1 ? "day" : "days"} done
              · 🔥 {getStreak(h.done)} day streak · 🏆 best {getBestStreak(h.done)}
            </span>
            <button onClick={() => renameHabit(h.id)}>Rename</button>
            <button onClick={() => deleteHabit(h.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}