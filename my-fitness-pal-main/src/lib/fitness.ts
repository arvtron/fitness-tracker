export type Goal = "Cut" | "Maintain" | "Bulk";

export interface Profile {
  name: string;
  goal: Goal;
  weight: number; // kg
  goalWeight?: number | undefined; // kg
  height: number; // cm
  age: number;
  activity: 1 | 2 | 3 | 4 | 5;
  workoutDays: number; // 1-6
}

export interface FoodIdea {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
}

export interface FoodLogEntry extends FoodIdea {
  id: string;
  at: number;
}

/** FoodIdea database from the original program. */
export const FOOD_IDEAS: FoodIdea[] = [
  { name: "Chicken", calories: 165, protein: 31, carbs: 0 },
  { name: "Greek Yogurt", calories: 100, protein: 17, carbs: 6 },
  { name: "Tofu", calories: 144, protein: 15, carbs: 3 },
  { name: "Rice", calories: 205, protein: 4, carbs: 45 },
  { name: "Sweet Potato", calories: 112, protein: 2, carbs: 26 },
  { name: "Apple", calories: 95, protein: 0, carbs: 25 },
];

export const ACTIVITY_LEVELS: {
  level: 1 | 2 | 3 | 4 | 5;
  label: string;
  description: string;
  multiplier: number;
}[] = [
  { level: 1, label: "Mostly resting", description: "Desk job, little to no exercise", multiplier: 1.2 },
  { level: 2, label: "Lightly active", description: "Light movement or exercise 1–3 days a week", multiplier: 1.375 },
  { level: 3, label: "Moderately active", description: "Exercise 3–5 days a week", multiplier: 1.55 },
  { level: 4, label: "Very active", description: "Hard exercise 6–7 days a week", multiplier: 1.725 },
  { level: 5, label: "Athlete mode", description: "Training twice a day or a physical job", multiplier: 1.9 },
];

/** Workout mappings from the original program. */
export const WORKOUTS: Record<string, string[]> = {
  "Full Body": ["Goblet Squat 3x10", "Push-Ups 3x12", "Dumbbell Row 3x10", "Plank 3x40s"],
  Push: ["Bench Press 4x8", "Overhead Press 3x10", "Incline Dumbbell Press 3x10", "Triceps Pushdown 3x12"],
  Pull: ["Pull-Ups 4x6", "Barbell Row 4x8", "Face Pulls 3x15", "Biceps Curl 3x12"],
  Legs: ["Back Squat 4x8", "Romanian Deadlift 3x10", "Walking Lunges 3x12", "Calf Raises 3x15"],
  Upper: ["Bench Press 4x8", "Lat Pulldown 4x10", "Lateral Raise 3x15", "Biceps Curl 3x12"],
  Lower: ["Deadlift 4x5", "Leg Press 3x12", "Hamstring Curl 3x12", "Hanging Knee Raise 3x15"],
  Cardio: ["Brisk Walk or Jog 25 min", "Bike Intervals 10x1 min", "Cooldown Stretch 5 min"],
  Rest: ["Easy walk", "Mobility flow 10 min", "Sleep 7–9 hours"],
};

/** Day split mapping by number of training days (1–6). */
export const SPLITS: Record<number, string[]> = {
  1: ["Full Body"],
  2: ["Upper", "Lower"],
  3: ["Push", "Pull", "Legs"],
  4: ["Upper", "Lower", "Push", "Pull"],
  5: ["Push", "Pull", "Legs", "Upper", "Cardio"],
  6: ["Push", "Pull", "Legs", "Push", "Pull", "Legs"],
};

export function buildWorkoutPlan(days: number) {
  const split = SPLITS[Math.min(6, Math.max(1, days))] ?? ["Push", "Pull", "Legs"];
  return split.map((focus, i) => ({
    day: `Day ${i + 1}`,
    focus,
    exercises: WORKOUTS[focus] ?? [],
  }));
}

export function bmr(p: Pick<Profile, "weight" | "height" | "age">) {
  // Mifflin-St Jeor
  return 10 * p.weight + 6.25 * p.height - 5 * p.age + 5;
}

export function activityMultiplier(level: number) {
  return ACTIVITY_LEVELS.find((a) => a.level === level)?.multiplier ?? 1.2;
}

export interface Targets {
  maintenance: number;
  calories: number;
  protein: number;
  carbs: number;
  proteinCalories: number;
  carbCalories: number;
}

export function calculateTargets(p: Profile): Targets {
  const maintenance = Math.round(bmr(p) * activityMultiplier(p.activity));
  let calories = maintenance;
  if (p.goal === "Cut") calories = maintenance - 500;
  if (p.goal === "Bulk") calories = maintenance + 300;
  calories = Math.max(1200, Math.round(calories));

  const protein = Math.round(p.weight * 2); // grams
  const proteinCalories = protein * 4; // 4 calories per gram
  const carbCalories = Math.round(calories * 0.45);
  const carbs = Math.round(carbCalories / 4); // 4 calories per gram

  return { maintenance, calories, protein, carbs, proteinCalories, carbCalories };
}

function safeNumber(value: unknown) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function totals(log: FoodLogEntry[]) {
  return log.reduce(
    (acc, f) => ({
      calories: acc.calories + safeNumber(f.calories),
      protein: acc.protein + safeNumber(f.protein),
      carbs: acc.carbs + safeNumber(f.carbs),
    }),
    { calories: 0, protein: 0, carbs: 0 },
  );
}

export function feedback(t: Targets, eaten: { calories: number; protein: number; carbs: number }) {
  const notes: string[] = [];
  const remaining = t.calories - eaten.calories;
  if (remaining > 300) notes.push(`You have ${remaining} calories left today — plenty of room for a solid meal.`);
  else if (remaining >= 0) notes.push(`Only ${remaining} calories left. Nice pacing today!`);
  else notes.push(`You're ${Math.abs(remaining)} calories over target. Totally fine — just ease up tomorrow.`);

  if (eaten.protein < t.protein) notes.push(`${t.protein - eaten.protein}g of protein to go (${(t.protein - eaten.protein) * 4} calories worth).`);
  else notes.push("Protein goal hit. Your muscles say thanks.");

  if (eaten.carbs < t.carbs) notes.push(`${t.carbs - eaten.carbs}g of carbs left for energy.`);
  else notes.push("Carbs are topped up — good fuel for your next session.");
  return notes;
}

export const REMINDERS = [
  "Drink some water before your next meal. Future you says thanks.",
  "A short walk counts. Movement is movement.",
  "Sleep is the cheapest performance enhancer there is.",
  "Progress beats perfection. Show up today.",
  "Stretch for five minutes. Your hips will forgive you.",
  "Eat the protein first — the rest gets easier.",
  "You don't have to feel motivated. You just have to start.",
];

export function reminderOfTheDay(seed = new Date().getDate()) {
  return REMINDERS[seed % REMINDERS.length];
}

export function todayKey(d = new Date()) {
  return d.toISOString().slice(0, 10);
}