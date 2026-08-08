import { createFileRoute, Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Onboarding } from "@/components/Onboarding";
import { MacroBar } from "@/components/MacroBar";
import { useFitness } from "@/lib/store";
import {
  buildWorkoutPlan,
  calculateTargets,
  feedback,
  reminderOfTheDay,
  totals,
} from "@/lib/fitness";
import { ArrowRight, HeartHandshake, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Today — FitPal fitness companion" },
      {
        name: "description",
        content: "Your daily fitness snapshot: calories, protein, carbs, today's workout, and a friendly nudge.",
      },
      { property: "og:title", content: "Today — FitPal fitness companion" },
      {
        property: "og:description",
        content: "Your daily fitness snapshot: calories, protein, carbs, today's workout, and a friendly nudge.",
      },
    ],
  }),
  component: Today,
});

function Today() {
  const { hydrated, profile, setProfile, today } = useFitness();

  if (!hydrated) {
    return (
      <main className="mx-auto flex max-w-5xl items-center justify-center px-4 py-24 text-muted-foreground">
        <Loader2 className="mr-2 size-5 animate-spin" /> Warming up…
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <div className="fade-rise mb-8 text-center">
          <h1 className="text-3xl font-bold sm:text-4xl">Hey there 👋 let's set you up</h1>
          <p className="mt-2 text-muted-foreground">
            Four quick steps and you'll have a workout plan and daily food targets that actually fit your week.
          </p>
        </div>
        <Onboarding
          onDone={(p) => {
            setProfile(p);
            toast.success(`Your plan is ready, ${p.name}!`);
          }}
        />
      </main>
    );
  }

  const targets = calculateTargets(profile);
  const eaten = totals(today);
  const plan = buildWorkoutPlan(profile.workoutDays);
  const todaysSession = plan[new Date().getDay() % plan.length];
  const notes = feedback(targets, eaten);

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <section className="fade-rise">
        <h1 className="text-3xl font-bold sm:text-4xl">Hi {profile.name} 👋</h1>
        <p className="mt-1 text-muted-foreground">
          Goal: <span className="font-bold text-foreground">{profile.goal}</span>
          {profile.goalWeight ? ` · ${profile.weight}kg → ${profile.goalWeight}kg` : ` · holding at ${profile.weight}kg`}
          {` · ${profile.workoutDays} training days`}
        </p>
      </section>

      <Card className="surface-card fade-rise gradient-fresh border-0 p-5 text-accent-foreground">
        <div className="flex items-start gap-3">
          <HeartHandshake className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="text-sm font-bold uppercase tracking-wide opacity-80">Daily reminder</p>
            <p className="text-lg font-bold">{reminderOfTheDay()}</p>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="surface-card fade-rise space-y-5 p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-bold">Today's nutrition</h2>
            <Link to="/nutrition" className="text-sm font-bold text-primary hover:underline">
              Log food
            </Link>
          </div>
          <MacroBar label="Calories" value={eaten.calories} target={targets.calories} unit="kcal" />
          <MacroBar label="Protein" value={eaten.protein} target={targets.protein} unit="g" tone="fresh" />
          <MacroBar label="Carbs" value={eaten.carbs} target={targets.carbs} unit="g" tone="fresh" />
          <ul className="space-y-1 rounded-2xl bg-secondary/60 p-4 text-sm">
            {notes.map((n) => (
              <li key={n}>· {n}</li>
            ))}
          </ul>
        </Card>

        <Card className="surface-card fade-rise space-y-4 p-6">
          <h2 className="text-xl font-bold">Today's session</h2>
          <div className="rounded-2xl border border-border p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{todaysSession?.day}</p>
            <p className="text-2xl font-bold">{todaysSession?.focus}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {todaysSession?.exercises.map((e) => (
                <li key={e} className="rounded-xl bg-secondary/60 px-3 py-2">
                  {e}
                </li>
              ))}
            </ul>
          </div>
          <Button asChild variant="secondary" className="w-full rounded-2xl">
            <Link to="/workouts">
              See the full week <ArrowRight className="size-4" />
            </Link>
          </Button>
        </Card>
      </div>
    </main>
  );
}