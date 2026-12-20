# Habit Tracker

A small React app for tracking daily habits. Add habits, tick them off each day, rename or delete them, and see how many days you've completed each one.

## Features
- Add, rename and delete habits, with undo for deletes
- Tick off today, or fix any of the last 7 days
- Current streak, best streak and total days for each habit
- A rocket that flies to an alien planet as you finish today's habits
- Download a backup of your habits and restore it later
- Saves to the browser with localStorage, so habits survive a refresh

## Run it locally
```bash
npm install
npm run dev
npm test
```

## What I learned
- Managing state with `useState` and saving it with `useEffect`
- Updating lists in React without changing the original array
- Handling forms and events

## Limits
Habits are saved per browser and device, not on a server, so they don't sync between devices.

## Next
- Monthly view
