# Forge — Personal Workout Tracker

A dark, high-contrast personal gym tracker. Expo + React Native + NativeWind.
Fully local: no backend, no auth, no accounts. All history and routines live
in `AsyncStorage` on your device.

## Design system

| Token | Hex | Use |
|---|---|---|
| `void` | `#0A0A0C` | App background |
| `ink` / `ink2` | `#131316` / `#1C1C21` | Card surfaces (ink2 sits "above" ink) |
| `line` | `#2A2A30` | Hairline borders |
| `bone` / `mist` / `smoke` | `#F3F2EF` / `#9C9BA5` / `#6B6A75` | Text: primary / secondary / tertiary |
| `volt` | `#C9FF3F` | Primary accent — progress, primary CTA, "trained" days |
| `plasma` | `#7B6CFF` | Secondary accent — Pull Day, "Next Exercise" |
| `ember` | `#FF5A4E` | Effort accent — rest timer, destructive actions |

Type: **Space Grotesk** (display, bold headlines) + **Inter** (body/UI) +
**JetBrains Mono** (timers, numeric data — set counts, durations). This mono
face is the one deliberate "instrument panel" touch: anything that's a live,
changing number (the workout clock, rep counters) reads as data, not prose.

Signature element: the gradient progress ring (`ProgressRing.js`) reused
across the dashboard goal ring and the rest timer countdown, always
volt→plasma or ember→plasma — it's the one motif that repeats everywhere
progress is the point.

## File structure

```
forge-fitness/
├── App.js                       # Font loading + navigation mount
├── app.json / babel.config.js / metro.config.js / tailwind.config.js
├── global.css                   # NativeWind v4 entry
├── src/
│   ├── theme/colors.js          # JS-side color tokens (for SVG/gradients)
│   ├── components/
│   │   ├── ProgressRing.js      # SVG circular progress (goal ring, rest timer)
│   │   ├── GlassCard.js         # Base card surface
│   │   ├── PrimaryButton.js     # Gradient CTA / ghost button
│   │   ├── RoutineCard.js       # Horizontal-scroll routine template card
│   │   ├── HistoryCard.js       # Past workout summary card
│   │   ├── WeekStrip.js         # 7-day strip on the dashboard
│   │   ├── MonthCalendar.js     # Full month grid (History screen)
│   │   ├── SetRow.js            # Editable weight/reps row + complete toggle
│   │   └── RestTimer.js         # Full-screen countdown modal
│   ├── screens/
│   │   ├── DashboardScreen.js
│   │   ├── ActiveWorkoutScreen.js
│   │   ├── RoutineBuilderScreen.js
│   │   └── HistoryScreen.js
│   ├── navigation/RootNavigator.js   # Bottom tabs (Home/History) + modal stack
│   ├── utils/
│   │   ├── storage.js           # AsyncStorage wrapper (history, templates, goal)
│   │   └── dateUtils.js         # Streak/week/month calendar math
│   └── data/templates.js        # Seed routines (Push/Pull/Legs/Core)
```

## Setup

```bash
# 1. Scaffold deps (from an empty Expo project, or drop these files into one)
npx create-expo-app forge-fitness --template blank
cd forge-fitness
# copy all files from this delivery over the scaffolded project, then:

npm install

# 2. NativeWind v4 (already wired in babel.config.js, metro.config.js,
#    tailwind.config.js, and global.css — just install the packages)
npx expo install nativewind tailwindcss react-native-reanimated react-native-svg

# 3. Run
npx expo start
```

NativeWind v4 needs three things to be present (already done for you here):
- `global.css` with the three `@tailwind` directives, imported once at the
  top of `App.js`.
- `metro.config.js` wrapped with `withNativeWind(config, { input: "./global.css" })`.
- `babel.config.js` with the `jsxImportSource: "nativewind"` preset option
  and the `nativewind/babel` plugin.

## How data flows

- **Templates** (routines) seed from `src/data/templates.js` into
  `AsyncStorage` on first read, then are fully owned by the Routine Builder
  screen (`upsertTemplate` / `deleteTemplate`).
- **Active session** is built fresh from a template each time you start a
  workout (`ActiveWorkoutScreen`), lives in local component state, and is
  only written to permanent history when you tap **Finish Workout** —
  quitting early discards it, by design, so you never get partial/junk
  history entries.
- **History** is an append-only array in `AsyncStorage`, read by both the
  Dashboard (today's minutes, streak, week strip) and the History screen
  (month calendar + summary cards).

## Notes / next steps you may want

- Rest timer default is fixed at 90s with ±15s adjust; wire a per-exercise
  custom rest duration in the Routine Builder if you want that later.
- Reordering exercises in the builder uses up/down arrows rather than true
  drag gestures — swap in `react-native-draggable-flatlist` if you want
  physical drag-and-drop; the list shape already matches what that library
  expects.
- No unit conversion — everything's in lb. Trivial to add a kg toggle in
  `storage.js` + `SetRow.js` if needed.
