import { useState, useEffect } from "react";
import {
  dayKey, defaultHabits, getBestStreak, getStreak, lastDays, parseHabits, toggleDay,
} from "./habits.js";
import SpaceScene from "./SpaceScene.jsx";

const KEY = "habits";

function load() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === null) return defaultHabits;
    const habits = parseHabits(saved);
    if (habits) return habits;
    // Keep a copy of unreadable data instead of silently overwriting it
    localStorage.setItem(`${KEY}-unreadable`, saved);
  } catch {
    // Storage is blocked: the app still works for this visit
  }
  return defaultHabits;
}

// Today's date, refreshed so a tab left open rolls over at midnight
function useToday() {
  const [today, setToday] = useState(dayKey);
  useEffect(() => {
    const check = () => setToday(dayKey());
    const timer = setInterval(check, 30_000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  return today;
}

const weekday = (key) =>
  new Date(`${key}T12:00`).toLocaleDateString("en", { weekday: "narrow" });

const longDate = (key) =>
  new Date(`${key}T12:00`).toLocaleDateString("en", {
    weekday: "long", month: "short", day: "numeric",
  });

function HabitCard({ habit, today, week, onToggle, onRename, onDelete }) {
  const [draft, setDraft] = useState(null); // null means not editing
  const done = habit.done.includes(today);

  function save(e) {
    e.preventDefault();
    if (draft.trim()) onRename(draft.trim());
    setDraft(null);
  }

  return (
    <li className={done ? "card done" : "card"}>
      <div className="row">
        {draft === null ? (
          <label className="name">
            <input type="checkbox" checked={done} onChange={() => onToggle(today)} />
            <span>{habit.name}</span>
          </label>
        ) : (
          <form className="rename" onSubmit={save}>
            <input
              autoFocus
              aria-label="Habit name"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setDraft(null)}
            />
            <button>Save</button>
          </form>
        )}
        <button type="button" className="ghost" onClick={() => setDraft(habit.name)}>Rename</button>
        <button type="button" className="ghost" onClick={onDelete}>Delete</button>
      </div>

      <div className="week">
        {week.map((day) => (
          <button
            type="button"
            key={day}
            className={habit.done.includes(day) ? "day on" : "day"}
            aria-pressed={habit.done.includes(day)}
            aria-label={`${habit.name}, ${longDate(day)}`}
            title={longDate(day)}
            onClick={() => onToggle(day)}
          >
            {weekday(day)}
          </button>
        ))}
      </div>

      <p className="stats">
        🔥 {getStreak(habit.done, today)} day streak · 🏆 best {getBestStreak(habit.done)} ·{" "}
        {habit.done.length} {habit.done.length === 1 ? "day" : "days"} total
      </p>
    </li>
  );
}

export default function App() {
  const [habits, setHabits] = useState(load);
  const [name, setName] = useState("");
  const [removed, setRemoved] = useState([]); // deleted habits, for undo
  const [message, setMessage] = useState("");
  const today = useToday();
  const week = lastDays(today);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(habits));
    } catch {
      // Storage is full or blocked: nothing useful to do
    }
  }, [habits]);

  const update = (id, change) =>
    setHabits((list) => list.map((h) => (h.id === id ? change(h) : h)));

  function addHabit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setHabits([...habits, { id: Date.now(), name: name.trim(), done: [] }]);
    setName("");
  }

  function deleteHabit(habit) {
    setRemoved([...removed, { habit, index: habits.indexOf(habit) }]);
    setHabits(habits.filter((h) => h !== habit));
  }

  function undoDelete() {
    const { habit, index } = removed.at(-1);
    setHabits(habits.toSpliced(index, 0, habit));
    setRemoved(removed.slice(0, -1));
  }

  function exportHabits() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(habits, null, 2)], { type: "application/json" })
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `habits-${today}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function importHabits(e) {
    const input = e.target;
    const file = input.files[0];
    if (!file) return;
    const imported = parseHabits(await file.text());
    input.value = ""; // allow picking the same file again
    if (!imported) return setMessage("That file is not a habit backup.");
    if (!window.confirm("Replace your current habits with the backup?")) return;
    setHabits(imported);
    setRemoved([]);
    setMessage("Backup restored.");
  }

  const doneToday = habits.filter((h) => h.done.includes(today)).length;

  return (
    <main>
      <header>
        <h1>Habit Tracker</h1>
        <p>{longDate(today)}</p>
      </header>

      <SpaceScene done={doneToday} total={habits.length} />

      <form className="add" onSubmit={addHabit}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New habit"
          aria-label="New habit"
        />
        <button>Add</button>
      </form>

      {habits.length === 0 && <p className="empty">No habits yet. Add one to launch. 🚀</p>}

      <ul>
        {habits.map((h) => (
          <HabitCard
            key={h.id}
            habit={h}
            today={today}
            week={week}
            onToggle={(day) => update(h.id, (habit) => toggleDay(habit, day))}
            onRename={(newName) => update(h.id, (habit) => ({ ...habit, name: newName }))}
            onDelete={() => deleteHabit(h)}
          />
        ))}
      </ul>

      {removed.length > 0 && (
        <p className="undo" role="status">
          Deleted “{removed.at(-1).habit.name}”.
          <button type="button" onClick={undoDelete}>Undo</button>
        </p>
      )}

      <footer>
        <button type="button" className="ghost" onClick={exportHabits}>Download backup</button>
        <label className="ghost file">
          Restore backup
          <input type="file" accept="application/json,.json" onChange={importHabits} />
        </label>
        <p role="status">{message}</p>
      </footer>
    </main>
  );
}
