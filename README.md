# Forge v2 — full re-platform

Every screen from the spec is built and wired together: onboarding through
achievements, all sharing one data layer. This is a genuine re-platform from
v1, not an incremental patch — new navigation system (expo-router), new
state layer (Context, not per-screen AsyncStorage calls), TypeScript
throughout.

## Setup

```bash
npm install     # package-lock.json pins the exact versions verified below —
                # `npm ci` if you want the install to fail loudly on drift
                # instead of silently re-resolving
npx expo run:ios      # or run:android
```

**Expo Go won't work for this one.** SDK 56 pulled Expo Go off the app
stores; you need a dev client (`expo run:ios`/`run:android` builds one
locally, or use an EAS dev build). `npx expo start` still works for the
Metro bundler itself once you've got a dev client installed once.

### Versions, verified for real

Every dependency below was checked against Expo's own SDK 56
`bundledNativeModules.json` (not just "whatever's latest," which is
already SDK 57 as of this writing) — this project's `package.json` and
`package-lock.json` reflect exactly what's in that manifest:

| Package | Version | Why it's pinned exactly |
|---|---|---|
| expo | 56.0.17 | the SDK itself |
| expo-router | ~56.2.16 | forked off React Navigation as of SDK 56 — see below |
| react-native | 0.85.3 | bundled RN for this SDK |
| react-native-reanimated | 4.3.1 | v4 — New Architecture only |
| react-native-worklets | 0.8.3 | v4's worklets runtime moved here from reanimated itself |
| react-native-gesture-handler | ~2.31.1 | **not 3.x** — that's what SDK 56 actually bundles despite 3.x being "latest" on npm |
| @react-native-async-storage/async-storage | 2.2.0 | same story — latest is 3.x, SDK 56 wants 2.2.0 |
| @shopify/flash-list | ^2.3.2 | v2 — JS-only now, no `estimatedItemSize` needed |
| nativewind / tailwindcss | ^4.2.6 / ^3.4.0 | deliberately kept on Tailwind v3 — nativewind 4.x's peer range technically allows v4 too, but v3 is the proven pairing (nativewind 5 is the one built for Tailwind v4, and it's still in preview) |

The two gesture-handler/async-storage version corrections above are the
kind of mistake that's easy to make by trusting `npm view <pkg> version` —
worth knowing if you add more expo-managed packages later: check
`node_modules/expo/bundledNativeModules.json` after installing `expo`
itself, that's the source of truth for your SDK, not npm's `latest` tag.

**Expo Router forked React Navigation in SDK 56.** Screens here import
`Tabs`, `Stack`, `Redirect`, `router`, `useLocalSearchParams` etc. straight
from `expo-router` — never from `@react-navigation/*`. If you're pattern
matching against older tutorials, that's the one thing that'll trip you up.

## What changed from v1, concretely

- **Navigation**: React Navigation (manual Stack + bottom-tabs component
  tree) → expo-router's file-based `app/` directory. See the route table
  below.
- **State**: every screen used to call `storage.js` directly and refetch on
  focus. Now there's one `AppDataProvider` (`src/context/AppDataProvider.tsx`)
  doing a single boot-time `AsyncStorage` read, splitting the result into
  six independent React Contexts (routines / history / session /
  achievements / exercise library / settings) so a screen reading
  `useHistory()` doesn't re-render when `useRoutines()` changes, etc.
- **Language**: JS → TypeScript throughout. `npm run typecheck` runs `tsc
  --noEmit`; the whole project currently passes clean.
- **Everything from v1 that still fits** (color tokens, `ProgressRing`,
  `PrimaryButton`, `WeekStrip`, `HistoryCard`, the general dark/glass/accent
  visual language) carried over — extended, not replaced.

## Route table

```
/                        → app/(tabs)/index.tsx        Dashboard
/history                 → app/(tabs)/history.tsx      History Calendar
/onboarding               → app/onboarding/index.tsx
/routine/new/edit          → app/routine/[id]/edit.tsx  (id="new" = blank/template start)
/routine/:id/edit           → app/routine/[id]/edit.tsx  (editing an existing routine)
/exercise/add                → app/exercise/add.tsx
/workout/active                → app/workout/active.tsx
/insights                        → app/insights.tsx
/achievements                      → app/achievements.tsx
```

There's deliberately no separate `app/index.tsx` gate file — Expo Router's
own docs recommend exactly this shape (tab group's own `index.tsx` resolves
`/` when there's no competing top-level index). The onboarding check lives
in `app/(tabs)/_layout.tsx` instead: it reads the SecureStore flag and
renders `<Redirect href="/onboarding" />` before the tab bar ever mounts if
the user hasn't been through onboarding yet.

## Data model & state (`src/context/AppDataProvider.tsx`)

Six hooks, one provider:

- `useExerciseLibrary()` — the ~75-exercise static dataset in
  `src/data/exercises.ts` merged with anything added via "Build Custom
  Exercise"
- `useRoutines()` — CRUD over `Routine[]`, seeded from
  `src/data/routineTemplates.ts` on first launch
- `useSession()` — the in-progress workout. Ephemeral by design: quitting
  mid-workout discards it, only "Finish Workout" writes to history
- `useHistory()` — `HistoryEntry[]`, append-only
- `useAchievements()` — **not independently stored.** Recomputed from
  history via `useMemo` on every change (`src/utils/achievementEngine.ts`),
  so adding a new badge to `src/data/achievements.ts` retroactively applies
  to existing history with no migration step. Only the unlock *timestamp*
  gets persisted, and only the first time a badge crosses its threshold —
  see the comment in `AppDataProvider.tsx` for why that matters (without
  it, `unlockedAt` would regenerate on every recompute instead of sticking)
- `useSettings()` — just `dailyGoalMinutes` and unit preference right now

`SecureStore` touches exactly one key: the onboarded boolean.

## Screen-by-screen notes

**01 Onboarding** — 3 swipeable `LinearGradient` cards, transitions driven
by `useAnimatedScrollHandler` + `interpolate` (fade/slide/scale tied to
scroll position, not a fixed timer). Writes the SecureStore flag only on
"Get Started" or "Skip" — never before, so nothing is forced up front.

**02 Dashboard** — quick stats (streak, this week's volume, last workout),
the goal progress ring carried over from v1, routine cards in a horizontal
`FlashList`, and a collapsible warm-up section
(`src/components/WarmupRow.tsx`) where each row runs its own countdown and
fires a success haptic on completion.

**03 Add Exercise** — search + category-chip filtering over the library via
`useMemo`, results in a `FlashList`, "Build Custom Exercise" as an inline
form rather than a separate route (simpler state handoff). Selecting an
exercise doesn't pass data through URL params — see
`src/context/PendingSelectionContext.tsx`: Add Exercise "offers" the
selection and navigates back; Edit Routine picks it up in a `useEffect`.
Small, dedicated context specifically because expo-router screens fully
unmount, so params are the usual way to hand data back but don't serialize
non-primitive objects cleanly.

**04 Edit Routine** — this is where most of the engineering effort went.
Two things worth knowing:
- **Drag-to-reorder** (`src/components/DraggableList.tsx`) is hand-rolled on
  `Gesture.Pan()` + Reanimated shared values (per your spec — not a
  third-party sortable-list library). Every row derives its own visual
  slot from two shared values owned by the list (`draggedIndex`,
  `dragTranslateY`); only on release does the actual array get reordered,
  so dragging itself never touches React state.
- Rows in the list are **fixed-height summaries** (name + sets/reps/rest
  at a glance); tapping one opens `ExerciseEditSheet` as a modal for the
  actual per-set weight/reps/warmup/superset editing. Variable-height
  expanding rows and absolute-positioned drag math don't mix well — this
  was the cleaner tradeoff rather than fighting that.
- New routines can start from one of the four starter templates or blank —
  distinct from those same templates being pre-seeded as the user's
  initial routines.

**05 Active Workout Logging** — `MuscleMap` (see below) fed by
`exerciseIntensity()`, so the current exercise's primary muscles render at
full color and secondary/assisting muscles at half. Completing a set
triggers `RestTimer`, which now genuinely uses Reanimated: the ring depletes
continuously on the UI thread via `withTiming`, decoupled from the
once-a-second JS interval that drives the haptic pulses and the numeric
countdown — smoother than a ring that snaps once per second.

**06 History Calendar** — day cells color-coded by a 5-step volume-intensity
scale (not a flat trained/untrained boolean), computed relative to your own
heaviest day so it stays meaningful regardless of how much you lift. Tap a
day to see that session's summary with `MuscleMap` showing what got
trained.

**07 Insights** — daily volume bar chart, an 8-week trend line, a PR list
(both raw max weight *and* Epley-estimated 1RM, since your original spec
flagged that exact ambiguity — showing both sidesteps picking one), and a
14-day rolling muscle-load diagram, all hand-built on `react-native-svg`
with zero charting library.

**08 Achievements** — 15 badges (5 milestone counts, 2 streak, 5 volume, 3
strength) across the 3 spec'd categories. Locked badges render dimmed with
a lock icon; tapping any badge opens `BadgeSheet`, a bottom sheet on
`expo-blur` showing progress and unlock criteria.

## The muscle map (`src/components/MuscleMap.tsx`)

One shared component, three consumers (05, 06, 07), each feeding it
different intensity data. It's a stylized geometric figure (paths/ellipses/
rects, not an anatomical illustration) — I prototyped the coordinates as
plain SVG and rendered them to PNG to check proportions and paint order
before porting them into `src/components/muscleMapShapes.ts`, since that's
the one asset in this whole app that's actually hard to get right by
reading code alone. Uses the same 22-muscle taxonomy from your very first
reference screenshots (chest, upper back, lats, front/side/rear delts,
traps, and so on) — carried through consistently rather than inventing a
new grouping.

## Known simplifications, if you want to push further

- **Routine versioning** — the "New version / Save version" buttons in your
  Edit Routine reference imply real version history (each save is an
  immutable snapshot; past sessions stay linked to the version they were
  performed under). Current model overwrites in place. Bigger feature,
  deliberately left out rather than half-built.
- **Drag-reorder** is scoped to Edit Routine's exercise list specifically;
  it's generic enough (`DraggableList<T>`) to reuse elsewhere if you want
  reorderable sets too.
- **Warm-up list** is a fixed 5-exercise set (`src/data/warmups.ts`) rather
  than user-editable — easy to extend into its own CRUD if you want that.
- No unit conversion yet — everything's lb. `UserSettings.unit` is already
  in the type; `Stepper`'s `suffix` prop is the only other place that'd
  need to react to it.
