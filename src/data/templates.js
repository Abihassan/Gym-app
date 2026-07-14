// Default routine templates. Seeded into AsyncStorage on first launch,
// then fully editable via the Routine Builder screen.
let uid = 0;
const id = () => `seed-${Date.now()}-${uid++}`;

const ex = (name, sets, reps, weight) => ({
  id: id(),
  name,
  targetSets: sets,
  targetReps: reps,
  targetWeight: weight,
});

export const DEFAULT_TEMPLATES = [
  {
    id: id(),
    name: "Push Day",
    mood: "ember",
    subtitle: "Chest · Shoulders · Triceps",
    exercises: [
      ex("Barbell Bench Press", 4, 8, 60),
      ex("Overhead Press", 3, 10, 35),
      ex("Incline Dumbbell Press", 3, 10, 22),
      ex("Cable Tricep Pushdown", 3, 12, 20),
      ex("Lateral Raise", 3, 15, 8),
    ],
  },
  {
    id: id(),
    name: "Pull Day",
    mood: "plasma",
    subtitle: "Back · Biceps",
    exercises: [
      ex("Deadlift", 4, 6, 90),
      ex("Pull-Up", 4, 8, 0),
      ex("Barbell Row", 3, 10, 50),
      ex("Face Pull", 3, 15, 12),
      ex("Barbell Curl", 3, 12, 20),
    ],
  },
  {
    id: id(),
    name: "Leg Day",
    mood: "volt",
    subtitle: "Quads · Hamstrings · Glutes",
    exercises: [
      ex("Back Squat", 4, 8, 70),
      ex("Romanian Deadlift", 3, 10, 50),
      ex("Walking Lunge", 3, 12, 16),
      ex("Leg Press", 3, 12, 90),
      ex("Standing Calf Raise", 4, 15, 40),
    ],
  },
  {
    id: id(),
    name: "Core & Conditioning",
    mood: "ember",
    subtitle: "Full body · 25 min",
    exercises: [
      ex("Hanging Leg Raise", 3, 12, 0),
      ex("Plank", 3, 60, 0),
      ex("Kettlebell Swing", 4, 15, 16),
      ex("Cable Woodchop", 3, 12, 15),
    ],
  },
];
