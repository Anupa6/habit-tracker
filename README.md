# Habit Tracker

A small React app for tracking daily habits. Add habits, tick them off each day, rename or delete them, and see how many days you've completed each one.

## Features
- Add, rename and delete habits
- Tick off today's habits
- Streak counter
- Saves to the browser with localStorage, so habits survive a refresh
- Streak counter showing consecutive days for each habit
- Clean styling with cards and a color theme

## Run it locally
```bash
npm install
npm run dev
```

## What I learned
- Managing state with `useState` and saving it with `useEffect`
- Updating lists in React without changing the original array
- Handling forms and events

## Limits
Habits are saved per browser and device, not on a server, so they don't sync between devices.

## Next
- Styling
- Weekly view
