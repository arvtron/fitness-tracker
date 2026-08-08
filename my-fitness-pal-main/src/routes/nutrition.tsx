import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MacroBar } from "@/components/MacroBar";
import { useFitness } from "@/lib/store";
import { calculateTargets, feedback, FOOD_IDEAS, totals, type FoodLogEntry } from "@/lib/fitness";
import { estimateFromResult, searchNutrition, type NutritionSearchResult } from "@/lib/nutrition-api";
import { Check, Database, Loader2, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/nutrition")({
  head: () => ({
    meta: [
      { title: "Nutrition & food log — FitPal" },
      { name: "description", content: "Daily calorie, protein, and carb targets with quick-add foods and a simple food log." },
    ],
  }),
  component: Nutrition,
});

type MacroDraft = { name: string; grams: string; calories: string; protein: string; carbs: string };

const emptyDraft: MacroDraft = { name: "", grams: "100", calories: "", protein: "", carbs: "" };

function Nutrition() {
  const { hydrated, profile, today, addFood, updateFood, removeFood, clearToday } = useFitness();
  const [custom, setCustom] = useState<MacroDraft>(emptyDraft);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<NutritionSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [apiError, setApiError] = useState("");
  const [selected, setSelected] = useState<NutritionSearchResult | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setApiError("");
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      setApiError("");
      try {
        setResults(await searchNutrition(query.trim(), controller.signal));
      } catch (e) {
        if ((e as Error).name !== "AbortError") setApiError("Couldn't reach the food database. You can still enter the numbers manually.");
      } finally {
        setSearching(false);
      }
    }, 450);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  if (!hydrated)
    return <main className="mx-auto flex max-w-5xl justify-center px-4 py-24 text-muted-foreground"><Loader2 className="mr-2 size-5 animate-spin" /> Loading your day…</main>;

  if (!profile)
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Set up your profile first</h1>
        <p className="mt-2 text-muted-foreground">We need a few numbers to work out your calorie target.</p>
        <Button asChild className="mt-6 rounded-2xl"><Link to="/">Start setup</Link></Button>
      </main>
    );

  const targets = calculateTargets(profile);
  const eaten = totals(today);
  const notes = feedback(targets, eaten);

  function applyEstimate(result: NutritionSearchResult) {
    const grams = Number(custom.grams) > 0 ? Number(custom.grams) : 100;
    const estimate = estimateFromResult(result, grams);
    setSelected(result);
    setCustom({
      name: result.brand ? `${result.name} (${result.brand})` : result.name,
      grams: String(grams),
      calories: String(estimate.calories),
      protein: String(estimate.protein),
      carbs: String(estimate.carbs),
    });
    setResults([]);
    setQuery("");
  }

  function changeGrams(value: string) {
    const grams = Number(value);
    setCustom((current) => {
      if (!selected || !Number.isFinite(grams) || grams <= 0) return { ...current, grams: value };
      const estimate = estimateFromResult(selected, grams);
      return { ...current, grams: value, calories: String(estimate.calories), protein: String(estimate.protein), carbs: String(estimate.carbs) };
    });
  }

  function addCustom(e: React.FormEvent) {
    e.preventDefault();
    const name = custom.name.trim().slice(0, 80);
    const calories = Number(custom.calories);
    const protein = Number(custom.protein || 0);
    const carbs = Number(custom.carbs || 0);
    if (!name) return setError("Give the food a name.");
    if (!Number.isFinite(calories) || calories < 0 || calories > 5000) return setError("Calories must be between 0 and 5000.");
    if (!Number.isFinite(protein) || !Number.isFinite(carbs) || protein < 0 || protein > 500 || carbs < 0 || carbs > 800) return setError("Those macro numbers look off.");
    setError("");
    addFood({ name, calories: Math.round(calories), protein: Math.round(protein * 10) / 10, carbs: Math.round(carbs * 10) / 10 });
    setCustom(emptyDraft);
    setSelected(null);
    toast.success(`${name} logged`);
  }

  function beginEdit(food: FoodLogEntry) {
    setEditId(food.id);
    setCustom({
      name: food.name,
      grams: "100",
      calories: String(food.calories),
      protein: String(food.protein),
      carbs: String(food.carbs),
    });
  }

  function saveEdit(id: string) {
    const calories = Number(custom.calories);
    const protein = Number(custom.protein);
    const carbs = Number(custom.carbs);
    if (![calories, protein, carbs].every(Number.isFinite) || calories < 0 || protein < 0 || carbs < 0) {
      setError("Please use valid positive numbers.");
      return;
    }
    updateFood(id, { name: custom.name.trim() || "Food", calories: Math.round(calories), protein: Math.round(protein * 10) / 10, carbs: Math.round(carbs * 10) / 10 });
    setEditId(null);
    setCustom(emptyDraft);
    setError("");
    toast.success("Food updated");
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <header className="fade-rise">
        <h1 className="text-3xl font-bold">Nutrition</h1>
        <p className="mt-1 text-muted-foreground">Maintenance ≈ {targets.maintenance} kcal · {profile.goal} target {targets.calories} kcal</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Card className="surface-card fade-rise space-y-5 p-6">
          <h2 className="text-xl font-bold">Today's progress</h2>
          <MacroBar label="Calories" value={eaten.calories} target={targets.calories} unit="kcal" />
          <MacroBar label="Protein" value={eaten.protein} target={targets.protein} unit="g" tone="fresh" />
          <MacroBar label="Carbs" value={eaten.carbs} target={targets.carbs} unit="g" tone="fresh" />
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl bg-secondary/60 p-3"><p className="text-muted-foreground">Protein calories</p><p className="text-lg font-bold">{Math.round(eaten.protein * 4)} / {targets.proteinCalories} kcal</p></div>
            <div className="rounded-2xl bg-secondary/60 p-3"><p className="text-muted-foreground">Carb calories</p><p className="text-lg font-bold">{Math.round(eaten.carbs * 4)} / {targets.carbCalories} kcal</p></div>
          </div>
          <ul className="space-y-1 rounded-2xl border border-border p-4 text-sm">{notes.map((n) => <li key={n}>· {n}</li>)}</ul>
        </Card>

        <div className="space-y-6">
          <Card className="surface-card fade-rise space-y-4 p-6">
            <div>
              <h2 className="text-xl font-bold">Find a food</h2>
              <p className="mt-1 text-sm text-muted-foreground">Search the Open Food Facts database. We'll estimate macros, then you can correct them before logging.</p>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" placeholder="Try “chicken breast”, “oatmeal”, or “banana”" />
              {searching && <Loader2 className="absolute right-3 top-3 size-4 animate-spin text-muted-foreground" />}
            </div>
            {apiError && <p className="text-xs text-destructive">{apiError}</p>}
            {query && !searching && results.length === 0 && !apiError && <p className="rounded-xl bg-secondary/60 p-3 text-sm text-muted-foreground">No good matches. Enter the food manually below.</p>}
            {results.length > 0 && (
              <div className="max-h-64 space-y-2 overflow-auto pr-1">
                {results.map((r) => (
                  <button key={r.id} onClick={() => applyEstimate(r)} className="w-full rounded-2xl border border-border bg-card p-3 text-left transition hover:-translate-y-0.5 hover:border-primary/50">
                    <span className="block font-bold">{r.name}</span>
                    <span className="block text-xs text-muted-foreground">{r.brand ? `${r.brand} · ` : ""}{Math.round(r.calories100g)} kcal · {Math.round(r.protein100g * 10) / 10}g protein · {Math.round(r.carbs100g * 10) / 10}g carbs / 100g</span>
                  </button>
                ))}
              </div>
            )}
            <div className="flex items-center gap-2 text-xs text-muted-foreground"><Database className="size-3.5" /> Powered by Open Food Facts · estimates can be corrected</div>
          </Card>

          <Card className="surface-card fade-rise space-y-4 p-6">
            <div><h2 className="text-xl font-bold">{selected ? "Review estimate" : "Add something else"}</h2><p className="text-sm text-muted-foreground">{selected ? "Change the serving size or any number before saving." : "No database result? You can enter everything yourself."}</p></div>
            <form onSubmit={addCustom} className="space-y-3">
              <div><Label htmlFor="fname">Food name</Label><Input id="fname" className="mt-1.5" maxLength={80} placeholder="Oats with berries" value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label htmlFor="fgrams">Amount (g)</Label><Input id="fgrams" inputMode="decimal" className="mt-1.5" value={custom.grams} onChange={(e) => changeGrams(e.target.value)} /></div>
                <div><Label htmlFor="fcal">Calories</Label><Input id="fcal" inputMode="decimal" className="mt-1.5" value={custom.calories} onChange={(e) => setCustom({ ...custom, calories: e.target.value })} /></div>
                <div><Label htmlFor="fpro">Protein (g)</Label><Input id="fpro" inputMode="decimal" className="mt-1.5" value={custom.protein} onChange={(e) => setCustom({ ...custom, protein: e.target.value })} /></div>
                <div><Label htmlFor="fcarb">Carbs (g)</Label><Input id="fcarb" inputMode="decimal" className="mt-1.5" value={custom.carbs} onChange={(e) => setCustom({ ...custom, carbs: e.target.value })} /></div>
              </div>
              {selected && <p className="rounded-xl bg-secondary/60 p-3 text-xs text-muted-foreground">Estimated from nutrition data per 100g. Change any number if the label on your food says something different.</p>}
              {error && <p className="text-xs font-semibold text-destructive">{error}</p>}
              <Button type="submit" className="w-full rounded-2xl"><Plus className="size-4" /> Log it</Button>
            </form>
          </Card>
        </div>
      </div>

      <Card className="surface-card fade-rise space-y-3 p-6">
        <div className="flex items-center justify-between"><h2 className="text-xl font-bold">Quick add</h2>{today.length > 0 && <Button variant="ghost" size="sm" className="rounded-xl" onClick={clearToday}>Clear day</Button>}</div>
        <p className="text-sm text-muted-foreground">Your original FitPal staples, ready in one tap.</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {FOOD_IDEAS.map((f) => <button key={f.name} onClick={() => { addFood(f); toast.success(`${f.name} logged`); }} className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-card p-3 text-left transition-all hover:-translate-y-0.5 hover:border-primary/50"><span><span className="block text-sm font-bold">{f.name}</span><span className="block text-xs text-muted-foreground">{f.calories} kcal · {f.protein}p · {f.carbs}c</span></span><Plus className="size-4 text-primary" /></button>)}
        </div>
      </Card>

      <Card className="surface-card fade-rise space-y-3 p-6">
        <div className="flex items-center justify-between"><h2 className="text-xl font-bold">Logged today</h2>{today.length > 0 && <Button variant="ghost" size="sm" className="rounded-xl" onClick={clearToday}>Clear day</Button>}</div>
        {today.length === 0 ? <p className="rounded-2xl bg-secondary/60 p-6 text-center text-sm text-muted-foreground">Nothing logged yet — add your first food and watch the bars fill up.</p> : (
          <ul className="divide-y divide-border">
            {today.map((f) => editId === f.id ? (
              <li key={f.id} className="space-y-3 py-4">
                <Input value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} />
                <div className="grid grid-cols-3 gap-2"><Input inputMode="decimal" aria-label="Calories" value={custom.calories} onChange={(e) => setCustom({ ...custom, calories: e.target.value })} /><Input inputMode="decimal" aria-label="Protein" value={custom.protein} onChange={(e) => setCustom({ ...custom, protein: e.target.value })} /><Input inputMode="decimal" aria-label="Carbs" value={custom.carbs} onChange={(e) => setCustom({ ...custom, carbs: e.target.value })} /></div>
                <div className="flex gap-2"><Button size="sm" className="rounded-xl" onClick={() => saveEdit(f.id)}><Check className="size-4" /> Save</Button><Button size="sm" variant="ghost" className="rounded-xl" onClick={() => { setEditId(null); setCustom(emptyDraft); }}><X className="size-4" /> Cancel</Button></div>
              </li>
            ) : (
              <li key={f.id} className="flex items-center justify-between gap-3 py-3">
                <div><p className="font-bold">{f.name}</p><p className="text-xs text-muted-foreground">{Number(f.calories) || 0} kcal · {Number(f.protein) || 0}g protein · {Number(f.carbs) || 0}g carbs</p></div>
                <div className="flex gap-1"><Button variant="ghost" size="icon" className="rounded-xl" aria-label={`Edit ${f.name}`} onClick={() => beginEdit(f)}><Pencil className="size-4" /></Button><Button variant="ghost" size="icon" className="rounded-xl" aria-label={`Remove ${f.name}`} onClick={() => removeFood(f.id)}><Trash2 className="size-4" /></Button></div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </main>
  );
}
