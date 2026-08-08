import { createFileRoute, Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useFitness } from "@/lib/store";
import { buildWorkoutPlan, WORKOUTS } from "@/lib/fitness";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/workouts")({
  head: () => ({
    meta: [
      { title: "Your weekly workout plan — FitPal" },
      {
        name: "description",
        content: "A training split built around the number of days you can actually train, with sets and reps per day.",
      },
      { property: "og:title", content: "Your weekly workout plan — FitPal" },
      {
        property: "og:description",
        content: "A training split built around the days you can train, with sets and reps for every session.",
      },
    ],
  }),
  component: Workouts,
});

function Workouts() {
  const { hydrated, profile } = useFitness();

  if (!hydrated)
    return (
      <main className="mx-auto flex max-w-5xl justify-center px-4 py-24 text-muted-foreground">
        <Loader2 className="mr-2 size-5 animate-spin" /> Loading your plan…
      </main>
    );

  if (!profile)
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Let's get to know you first</h1>
        <p className="mt-2 text-muted-foreground">Finish the quick setup and your plan appears here.</p>
        <Button asChild className="mt-6 rounded-2xl">
          <Link to="/">Start setup</Link>
        </Button>
      </main>
    );

  const plan = buildWorkoutPlan(profile.workoutDays);

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <header className="fade-rise">
        <h1 className="text-3xl font-bold">Your week, mapped out</h1>
        <p className="mt-1 text-muted-foreground">
          {profile.workoutDays} training {profile.workoutDays === 1 ? "day" : "days"} · tuned for your {profile.goal.toLowerCase()} goal.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {plan.map((d, i) => (
          <Card
            key={d.day}
            className="surface-card fade-rise space-y-3 p-5"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="flex items-center gap-3">
              <span className="gradient-warm flex size-10 items-center justify-center rounded-2xl font-bold text-primary-foreground">
                {i + 1}
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{d.day}</p>
                <p className="text-lg font-bold">{d.focus}</p>
              </div>
            </div>
            <ul className="space-y-2 text-sm">
              {d.exercises.map((e) => (
                <li key={e} className="rounded-xl bg-secondary/60 px-3 py-2">
                  {e}
                </li>
              ))}
            </ul>
          </Card>
        ))}
        <Card className="surface-card fade-rise space-y-3 p-5">
          <div className="flex items-center gap-3">
            <span className="gradient-fresh flex size-10 items-center justify-center rounded-2xl font-bold text-accent-foreground">
              ☾
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Off days</p>
              <p className="text-lg font-bold">Rest</p>
            </div>
          </div>
          <ul className="space-y-2 text-sm">
            {WORKOUTS["Rest"]?.map((e) => (
              <li key={e} className="rounded-xl bg-secondary/60 px-3 py-2">
                {e}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </main>
  );
}