// Central type definitions. Nothing in here touches AsyncStorage or React —
// pure data shapes only, so any file can import from here with zero risk of
// circular imports back into context/storage code.

export type MuscleGroup =
  | "chest"
  | "upperBack"
  | "lats"
  | "frontDelts"
  | "sideDelts"
  | "rearDelts"
  | "upperTraps"
  | "biceps"
  | "triceps"
  | "forearms"
  | "abs"
  | "obliques"
  | "lowerBack"
  | "neck"
  | "serratus"
  | "quads"
  | "hamstrings"
  | "glutes"
  | "calves"
  | "abductors"
  | "adductors"
  | "tibialis";

export type Equipment =
  | "barbell"
  | "dumbbell"
  | "machine"
  | "cable"
  | "bodyweight"
  | "kettlebell";

export type Mood = "volt" | "plasma" | "ember";

/** A library exercise — the catalog Screen 03 searches/filters over. */
export interface Exercise {
  id: string;
  name: string;
  aliases: string[];
  category: MuscleGroup; // primary filter-chip bucket
  equipment: Equipment;
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  isCustom?: boolean;
}

/** One planned set inside a routine (targets, not actuals). */
export interface RoutineSet {
  id: string;
  targetWeight: number;
  targetReps: number;
  isWarmup: boolean;
}

/** An exercise as it's configured inside a specific routine. */
export interface RoutineExercise {
  id: string;
  exerciseId: string; // -> Exercise.id
  order: number;
  supersetWithNext: boolean;
  restSec: number;
  sets: RoutineSet[];
}

export interface Routine {
  id: string;
  name: string;
  mood: Mood;
  exercises: RoutineExercise[];
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

/** One completed set, logged live during a session. */
export interface LoggedSet {
  weight: number;
  reps: number;
  isWarmup: boolean;
  completed: boolean;
}

/** A single exercise's log within an in-progress or finished session. */
export interface SessionExercise {
  exerciseId: string;
  name: string;
  category: MuscleGroup;
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  sets: LoggedSet[];
}

/** The active, in-progress workout. Lives only in memory + a lightweight
 * AsyncStorage mirror for crash recovery — never written to History until
 * the user explicitly finishes it. */
export interface WorkoutSession {
  id: string;
  routineId: string | null;
  routineName: string;
  mood: Mood;
  startedAt: number; // epoch ms
  exercises: SessionExercise[];
}

/** One finished, permanent workout record. */
export interface HistoryEntry {
  id: string;
  routineId: string | null;
  routineName: string;
  mood: Mood;
  date: string; // ISO
  durationSec: number;
  exercises: SessionExercise[];
  musclesTrained: MuscleGroup[]; // derived once at save time, cached
  totalVolume: number; // derived once at save time, cached (lb)
  totalSets: number; // derived, cached
  totalReps: number; // derived, cached
}

export interface PersonalRecord {
  exerciseId: string;
  exerciseName: string;
  maxWeight: { value: number; reps: number; date: string };
  estimated1RM: { value: number; date: string }; // Epley: w * (1 + reps/30)
}

export type AchievementCategory = "milestones" | "volume" | "strength";

export type AchievementMetric =
  | "totalWorkouts"
  | "totalSetsLogged"
  | "totalReps"
  | "totalVolume"
  | "prCount"
  | "streakDays"
  | "exerciseMaxWeight";

export interface Achievement {
  id: string;
  category: AchievementCategory;
  name: string;
  description: string;
  icon: string; // lucide icon name, resolved in BadgeCard
  criteria: {
    metric: AchievementMetric;
    threshold: number;
    exerciseId?: string; // only used when metric === "exerciseMaxWeight"
  };
}

/** Persisted separately from the Achievement config so unlock dates never
 * shift if criteria definitions change later. */
export interface AchievementUnlock {
  achievementId: string;
  unlockedAt: string | null; // ISO, or null while locked
}

export interface UserSettings {
  dailyGoalMinutes: number;
  unit: "lb" | "kg";
}
