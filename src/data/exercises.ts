import type { Equipment, Exercise, MuscleGroup } from "../types";

let n = 0;
const nextId = () => `ex-${(++n).toString().padStart(3, "0")}`;

function ex(
  name: string,
  category: MuscleGroup,
  equipment: Equipment,
  primaryMuscles: MuscleGroup[],
  secondaryMuscles: MuscleGroup[] = [],
  aliases: string[] = []
): Exercise {
  return {
    id: nextId(),
    name,
    aliases,
    category,
    equipment,
    primaryMuscles,
    secondaryMuscles,
  };
}

// ---------- Chest ----------
const chest: Exercise[] = [
  ex("Barbell Bench Press", "chest", "barbell", ["chest"], ["triceps", "frontDelts"], ["bench press"]),
  ex("Incline Barbell Bench Press", "chest", "barbell", ["chest"], ["frontDelts", "triceps"]),
  ex("Decline Barbell Bench Press", "chest", "barbell", ["chest"], ["triceps"]),
  ex("Dumbbell Bench Press", "chest", "dumbbell", ["chest"], ["triceps", "frontDelts"]),
  ex("Incline Dumbbell Press", "chest", "dumbbell", ["chest"], ["frontDelts", "triceps"]),
  ex("Decline Dumbbell Press", "chest", "dumbbell", ["chest"], ["triceps"]),
  ex("Dumbbell Fly", "chest", "dumbbell", ["chest"], []),
  ex("Cable Crossover", "chest", "cable", ["chest"], []),
  ex("Pec Deck Machine", "chest", "machine", ["chest"], []),
  ex("Push-Up", "chest", "bodyweight", ["chest"], ["triceps", "frontDelts", "abs"]),
  ex("Chest Dip", "chest", "bodyweight", ["chest"], ["triceps"]),
  ex("Machine Chest Press", "chest", "machine", ["chest"], ["triceps"]),
];

// ---------- Upper Back / Lats ----------
const back: Exercise[] = [
  ex("Bent-Over Barbell Row", "upperBack", "barbell", ["upperBack"], ["lats", "biceps", "rearDelts"]),
  ex("Pendlay Row", "upperBack", "barbell", ["upperBack"], ["lats", "biceps"]),
  ex("Seated Cable Row", "upperBack", "cable", ["upperBack"], ["lats", "biceps"]),
  ex("Chest-Supported T-Bar Row", "upperBack", "machine", ["upperBack"], ["lats", "biceps"]),
  ex("Face Pull", "rearDelts", "cable", ["rearDelts"], ["upperBack", "upperTraps"]),
  ex("Barbell Shrug", "upperTraps", "barbell", ["upperTraps"], []),
  ex("Dumbbell Shrug", "upperTraps", "dumbbell", ["upperTraps"], []),
  ex("Smith Machine Shrug", "upperTraps", "machine", ["upperTraps"], []),
  ex("Hyperextension", "lowerBack", "bodyweight", ["lowerBack"], ["glutes", "hamstrings"]),
  ex("Good Morning", "lowerBack", "barbell", ["lowerBack"], ["hamstrings", "glutes"]),
];

const lats: Exercise[] = [
  ex("Pull-Up", "lats", "bodyweight", ["lats"], ["biceps", "upperBack"]),
  ex("Overhand Grip Weighted Pull-Up", "lats", "bodyweight", ["lats"], ["biceps", "upperBack"]),
  ex("Chin-Up", "lats", "bodyweight", ["lats"], ["biceps"]),
  ex("Lat Pulldown", "lats", "cable", ["lats"], ["biceps", "upperBack"]),
  ex("Close-Grip Lat Pulldown", "lats", "cable", ["lats"], ["biceps"]),
  ex("Straight-Arm Pulldown", "lats", "cable", ["lats"], []),
  ex("Single-Arm Dumbbell Row", "lats", "dumbbell", ["lats"], ["upperBack", "biceps"]),
  ex("Deadlift", "lats", "barbell", ["lats", "lowerBack"], ["glutes", "hamstrings", "upperTraps"], ["conventional deadlift"]),
];

// ---------- Shoulders ----------
const shoulders: Exercise[] = [
  ex("Barbell Overhead Press", "frontDelts", "barbell", ["frontDelts"], ["triceps", "sideDelts"], ["ohp", "military press"]),
  ex("Dumbbell Shoulder Press", "frontDelts", "dumbbell", ["frontDelts"], ["triceps", "sideDelts"]),
  ex("Machine Shoulder Press", "frontDelts", "machine", ["frontDelts"], ["triceps"]),
  ex("Arnold Press", "frontDelts", "dumbbell", ["frontDelts"], ["sideDelts", "triceps"]),
  ex("Front Raise", "frontDelts", "dumbbell", ["frontDelts"], []),
  ex("Dumbbell Lateral Raise", "sideDelts", "dumbbell", ["sideDelts"], []),
  ex("Seated Dumbbell Lateral Raise", "sideDelts", "dumbbell", ["sideDelts"], []),
  ex("Cable Lateral Raise", "sideDelts", "cable", ["sideDelts"], []),
  ex("Single Arm High Cable Lateral Raise", "sideDelts", "cable", ["sideDelts"], ["frontDelts", "upperTraps"]),
  ex("Reverse Pec Deck Fly", "rearDelts", "machine", ["rearDelts"], ["upperBack"]),
  ex("Overhand Grip Machine Rear Delt Fly", "rearDelts", "machine", ["rearDelts"], ["upperBack", "upperTraps"]),
  ex("Bent-Over Dumbbell Rear Delt Fly", "rearDelts", "dumbbell", ["rearDelts"], ["upperBack"]),
];

// ---------- Arms ----------
const biceps: Exercise[] = [
  ex("Barbell Curl", "biceps", "barbell", ["biceps"], ["forearms"]),
  ex("EZ-Bar Curl", "biceps", "barbell", ["biceps"], ["forearms"]),
  ex("Dumbbell Curl", "biceps", "dumbbell", ["biceps"], ["forearms"]),
  ex("Incline Dumbbell Curl", "biceps", "dumbbell", ["biceps"], []),
  ex("Incline Hammer Curl", "biceps", "dumbbell", ["biceps"], ["forearms"]),
  ex("Hammer Curl", "biceps", "dumbbell", ["biceps"], ["forearms"]),
  ex("Cable Curl", "biceps", "cable", ["biceps"], []),
  ex("Preacher Curl", "biceps", "machine", ["biceps"], []),
  ex("Concentration Curl", "biceps", "dumbbell", ["biceps"], []),
];

const triceps: Exercise[] = [
  ex("Cable Rope Overhead Triceps Extension", "triceps", "cable", ["triceps"], []),
  ex("Cable Tricep Pushdown", "triceps", "cable", ["triceps"], []),
  ex("Skull Crusher", "triceps", "barbell", ["triceps"], []),
  ex("Dumbbell Overhead Triceps Extension", "triceps", "dumbbell", ["triceps"], []),
  ex("Close-Grip Bench Press", "triceps", "barbell", ["triceps"], ["chest"]),
  ex("Triceps Kickback", "triceps", "dumbbell", ["triceps"], []),
  ex("Bench Dip", "triceps", "bodyweight", ["triceps"], ["chest"]),
];

const forearms: Exercise[] = [
  ex("Barbell Wrist Curl", "forearms", "barbell", ["forearms"], []),
  ex("Reverse Wrist Curl", "forearms", "barbell", ["forearms"], []),
  ex("Farmer's Carry", "forearms", "dumbbell", ["forearms"], ["upperTraps", "abs"]),
  ex("Dead Hang", "forearms", "bodyweight", ["forearms"], ["lats"]),
];

// ---------- Core ----------
const core: Exercise[] = [
  ex("Hanging Leg Raise", "abs", "bodyweight", ["abs"], ["obliques"]),
  ex("Cable Crunch", "abs", "cable", ["abs"], []),
  ex("Plank", "abs", "bodyweight", ["abs"], ["obliques", "lowerBack"]),
  ex("Sit-Up", "abs", "bodyweight", ["abs"], []),
  ex("Ab Wheel Rollout", "abs", "bodyweight", ["abs"], ["lowerBack"]),
  ex("Cable Woodchop", "obliques", "cable", ["obliques"], ["abs"]),
  ex("Russian Twist", "obliques", "bodyweight", ["obliques"], ["abs"]),
  ex("Side Plank", "obliques", "bodyweight", ["obliques"], ["abs"]),
  ex("Kettlebell Swing", "glutes", "kettlebell", ["glutes", "hamstrings"], ["lowerBack", "abs"]),
];

// ---------- Legs ----------
const legs: Exercise[] = [
  ex("Barbell Back Squat", "quads", "barbell", ["quads", "glutes"], ["hamstrings", "lowerBack"], ["back squat"]),
  ex("Front Squat", "quads", "barbell", ["quads"], ["glutes", "abs"]),
  ex("Leg Press", "quads", "machine", ["quads"], ["glutes", "hamstrings"]),
  ex("Walking Lunge", "quads", "dumbbell", ["quads", "glutes"], ["hamstrings"]),
  ex("Bulgarian Split Squat", "quads", "dumbbell", ["quads", "glutes"], ["hamstrings"]),
  ex("Leg Extension", "quads", "machine", ["quads"], []),
  ex("Hack Squat", "quads", "machine", ["quads"], ["glutes"]),
  ex("Romanian Deadlift", "hamstrings", "barbell", ["hamstrings"], ["glutes", "lowerBack"], ["rdl"]),
  ex("Seated Hamstring Curl", "hamstrings", "machine", ["hamstrings"], []),
  ex("Lying Leg Curl", "hamstrings", "machine", ["hamstrings"], []),
  ex("Hip Thrust", "glutes", "barbell", ["glutes"], ["hamstrings"]),
  ex("Cable Glute Kickback", "glutes", "cable", ["glutes"], []),
  ex("Standing Calf Raise", "calves", "machine", ["calves"], []),
  ex("Seated Calf Raise", "calves", "machine", ["calves"], []),
  ex("Cable Hip Abduction", "abductors", "cable", ["abductors"], ["glutes"]),
  ex("Machine Hip Abduction", "abductors", "machine", ["abductors"], ["glutes"]),
  ex("Cable Hip Adduction", "adductors", "cable", ["adductors"], []),
  ex("Machine Hip Adduction", "adductors", "machine", ["adductors"], []),
  ex("Tibialis Raise", "tibialis", "bodyweight", ["tibialis"], []),
];

export const EXERCISE_LIBRARY: Exercise[] = [
  ...chest,
  ...back,
  ...lats,
  ...shoulders,
  ...biceps,
  ...triceps,
  ...forearms,
  ...core,
  ...legs,
];

export function findExercise(id: string): Exercise | undefined {
  return EXERCISE_LIBRARY.find((e) => e.id === id);
}
