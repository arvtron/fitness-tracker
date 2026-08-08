import { useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { ACTIVITY_LEVELS, type Goal, type Profile } from "@/lib/fitness";
import { Loader2, Sparkles } from "lucide-react";

const schema = z
  .object({
    name: z.string().trim().max(40).optional(),
    goal: z.enum(["Cut", "Maintain", "Bulk"]),
    weight: z.number({ invalid_type_error: "Enter your weight" }).min(30, "Must be at least 30 kg").max(300, "That seems too high"),
    goalWeight: z.number().min(30).max(300).optional(),
    height: z.number({ invalid_type_error: "Enter your height" }).min(120, "Must be at least 120 cm").max(230, "That seems too tall"),
    age: z.number({ invalid_type_error: "Enter your age" }).min(14, "Must be 14 or older").max(90, "That seems too high"),
    activity: z.number().min(1).max(5),
    workoutDays: z.number().min(1, "Pick at least 1 day").max(6, "Six days is the max"),
  })
  .refine((v) => v.goal === "Maintain" || v.goalWeight !== undefined, {
    message: "Add a goal weight for this goal",
    path: ["goalWeight"],
  });

const GOALS: { value: Goal; blurb: string; emoji: string }[] = [
  { value: "Cut", blurb: "Lose fat, keep strength", emoji: "🔥" },
  { value: "Maintain", blurb: "Stay where you are", emoji: "🌿" },
  { value: "Bulk", blurb: "Build size and strength", emoji: "🌱" },
];

export function Onboarding({
  initial,
  submitLabel = "Build my plan",
  onDone,
}: {
  initial?: Profile | null;
  submitLabel?: string;
  onDone: (p: Profile) => void;
}) {
  const [goal, setGoal] = useState<Goal>(initial?.goal ?? "Maintain");
  const [values, setValues] = useState({
    name: initial?.name ?? "",
    weight: initial?.weight?.toString() ?? "",
    goalWeight: initial?.goalWeight?.toString() ?? "",
    height: initial?.height?.toString() ?? "",
    age: initial?.age?.toString() ?? "",
  });
  const [activity, setActivity] = useState<number>(initial?.activity ?? 2);
  const [days, setDays] = useState<number>(initial?.workoutDays ?? 3);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const num = (v: string) => (v.trim() === "" ? NaN : Number(v));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse({
      name: values.name,
      goal,
      weight: num(values.weight),
      goalWeight: goal === "Maintain" ? undefined : num(values.goalWeight),
      height: num(values.height),
      age: num(values.age),
      activity,
      workoutDays: days,
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      return;
    }
    setErrors({});
    setLoading(true);
    const data = parsed.data;
    setTimeout(() => {
      onDone({
        name: data.name?.trim() || "friend",
        goal: data.goal,
        weight: data.weight,
        goalWeight: data.goalWeight,
        height: data.height,
        age: data.age,
        activity: data.activity as Profile["activity"],
        workoutDays: data.workoutDays,
      });
      setLoading(false);
    }, 650);
  }

  const field = (key: string) =>
    errors[key] ? <p className="mt-1 text-xs font-semibold text-destructive">{errors[key]}</p> : null;

  return (
    <form onSubmit={submit} className="space-y-6">
      <Card className="surface-card fade-rise space-y-5 p-6">
        <div>
          <h2 className="text-xl font-bold">First, the basics</h2>
          <p className="text-sm text-muted-foreground">No judgement here — just numbers we can work with.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="name">What should we call you?</Label>
            <Input
              id="name"
              className="mt-1.5"
              placeholder="Alex"
              maxLength={40}
              value={values.name}
              onChange={(e) => setValues({ ...values, name: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="age">Age (years)</Label>
            <Input
              id="age"
              inputMode="numeric"
              className="mt-1.5"
              placeholder="28"
              value={values.age}
              onChange={(e) => setValues({ ...values, age: e.target.value })}
            />
            {field("age")}
          </div>
          <div>
            <Label htmlFor="height">Height (cm)</Label>
            <Input
              id="height"
              inputMode="decimal"
              className="mt-1.5"
              placeholder="175"
              value={values.height}
              onChange={(e) => setValues({ ...values, height: e.target.value })}
            />
            {field("height")}
          </div>
          <div>
            <Label htmlFor="weight">Current weight (kg)</Label>
            <Input
              id="weight"
              inputMode="decimal"
              className="mt-1.5"
              placeholder="72"
              value={values.weight}
              onChange={(e) => setValues({ ...values, weight: e.target.value })}
            />
            {field("weight")}
          </div>
        </div>
      </Card>

      <Card className="surface-card fade-rise space-y-4 p-6">
        <div>
          <h2 className="text-xl font-bold">What are you going for?</h2>
          <p className="text-sm text-muted-foreground">You can change this any time in settings.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {GOALS.map((g) => (
            <button
              key={g.value}
              type="button"
              onClick={() => setGoal(g.value)}
              aria-pressed={goal === g.value}
              className={`rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 ${
                goal === g.value
                  ? "border-primary bg-secondary shadow-[var(--shadow-soft)]"
                  : "border-border bg-card hover:border-primary/40"
              }`}
            >
              <span className="text-2xl">{g.emoji}</span>
              <p className="mt-1 font-bold">{g.value}</p>
              <p className="text-xs text-muted-foreground">{g.blurb}</p>
            </button>
          ))}
        </div>
        {goal !== "Maintain" && (
          <div className="fade-rise max-w-xs">
            <Label htmlFor="goalWeight">Goal weight (kg)</Label>
            <Input
              id="goalWeight"
              inputMode="decimal"
              className="mt-1.5"
              placeholder={goal === "Cut" ? "68" : "78"}
              value={values.goalWeight}
              onChange={(e) => setValues({ ...values, goalWeight: e.target.value })}
            />
            {field("goalWeight")}
          </div>
        )}
      </Card>

      <Card className="surface-card fade-rise space-y-4 p-6">
        <div>
          <h2 className="text-xl font-bold">How active is a normal week?</h2>
          <p className="text-sm text-muted-foreground">Be honest — it makes your calorie target accurate.</p>
        </div>
        <div className="grid gap-2">
          {ACTIVITY_LEVELS.map((a) => (
            <button
              key={a.level}
              type="button"
              onClick={() => setActivity(a.level)}
              aria-pressed={activity === a.level}
              className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-colors ${
                activity === a.level ? "border-primary bg-secondary" : "border-border bg-card hover:bg-secondary/60"
              }`}
            >
              <span className="gradient-fresh flex size-8 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-accent-foreground">
                {a.level}
              </span>
              <span>
                <span className="block text-sm font-bold">{a.label}</span>
                <span className="block text-xs text-muted-foreground">{a.description}</span>
              </span>
            </button>
          ))}
        </div>
      </Card>

      <Card className="surface-card fade-rise space-y-4 p-6">
        <div>
          <h2 className="text-xl font-bold">Training days per week</h2>
          <p className="text-sm text-muted-foreground">Pick between 1 and 6 — we'll build the split around it.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5, 6].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              aria-pressed={days === d}
              className={`size-12 rounded-2xl border text-base font-bold transition-transform hover:-translate-y-0.5 ${
                days === d ? "gradient-warm border-transparent text-primary-foreground" : "border-border bg-card"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
        {field("workoutDays")}
      </Card>

      <Button type="submit" size="lg" className="w-full rounded-2xl text-base" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Building your plan…
          </>
        ) : (
          <>
            <Sparkles className="size-4" /> {submitLabel}
          </>
        )}
      </Button>
    </form>
  );
}