import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Onboarding } from "@/components/Onboarding";
import { useFitness } from "@/lib/store";
import { calculateTargets } from "@/lib/fitness";
import { Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Profile & settings — FitPal" },
      {
        name: "description",
        content: "Update your goal, weight, activity level, and training days, or restart your setup from scratch.",
      },
      { property: "og:title", content: "Profile & settings — FitPal" },
      {
        property: "og:description",
        content: "Update your goal, body stats, activity level, and training days any time.",
      },
    ],
  }),
  component: Settings,
});

function Settings() {
  const { hydrated, profile, setProfile, resetAll } = useFitness();
  const [editing, setEditing] = useState(false);
  const navigate = useNavigate();

  if (!hydrated)
    return (
      <main className="mx-auto flex max-w-5xl justify-center px-4 py-24 text-muted-foreground">
        <Loader2 className="mr-2 size-5 animate-spin" /> Loading…
      </main>
    );

  if (!profile)
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Nothing to edit yet</h1>
        <Button asChild className="mt-6 rounded-2xl">
          <Link to="/">Start setup</Link>
        </Button>
      </main>
    );

  const targets = calculateTargets(profile);

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <header className="fade-rise">
        <h1 className="text-3xl font-bold">Profile & settings</h1>
        <p className="mt-1 text-muted-foreground">Everything stays on this device.</p>
      </header>

      {editing ? (
        <Onboarding
          initial={profile}
          submitLabel="Save changes"
          onDone={(p) => {
            setProfile(p);
            setEditing(false);
            toast.success("Profile updated");
          }}
        />
      ) : (
        <Card className="surface-card fade-rise space-y-4 p-6">
          <dl className="grid gap-3 sm:grid-cols-2">
            {[
              ["Name", profile.name],
              ["Goal", profile.goal],
              ["Current weight", `${profile.weight} kg`],
              ["Goal weight", profile.goalWeight ? `${profile.goalWeight} kg` : "—"],
              ["Height", `${profile.height} cm`],
              ["Age", `${profile.age}`],
              ["Activity level", `${profile.activity} / 5`],
              ["Training days", `${profile.workoutDays} per week`],
              ["Maintenance", `${targets.maintenance} kcal`],
              ["Daily target", `${targets.calories} kcal · ${targets.protein}g protein · ${targets.carbs}g carbs`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-secondary/60 p-3">
                <dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{k}</dt>
                <dd className="font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <Button className="w-full rounded-2xl" onClick={() => setEditing(true)}>
            Edit my details
          </Button>
        </Card>
      )}

      <Card className="surface-card fade-rise space-y-3 p-6">
        <h2 className="text-lg font-bold">Start over</h2>
        <p className="text-sm text-muted-foreground">
          This clears your profile and every food log on this device. There's no undo.
        </p>
        <Button
          variant="outline"
          className="rounded-2xl"
          onClick={() => {
            resetAll();
            toast("Everything reset — let's start fresh.");
            navigate({ to: "/" });
          }}
        >
          <RotateCcw className="size-4" /> Reset and restart onboarding
        </Button>
      </Card>
    </main>
  );
}