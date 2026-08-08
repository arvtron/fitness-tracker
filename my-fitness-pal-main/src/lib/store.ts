import { useCallback, useEffect, useState } from "react";
import type { FoodLogEntry, Profile } from "./fitness";
import { todayKey } from "./fitness";

const PROFILE_KEY = "fitpal.profile";
const LOG_KEY = "fitpal.log";

type LogMap = Record<string, FoodLogEntry[]>;

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function useFitness() {
  const [hydrated, setHydrated] = useState(false);
  const [profile, setProfileState] = useState<Profile | null>(null);
  const [logs, setLogs] = useState<LogMap>({});

  useEffect(() => {
    setProfileState(read<Profile | null>(PROFILE_KEY, null));
    setLogs(read<LogMap>(LOG_KEY, {}));
    setHydrated(true);
  }, []);

  const setProfile = useCallback((p: Profile | null) => {
    setProfileState(p);
    if (typeof window === "undefined") return;
    if (p) window.localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
    else window.localStorage.removeItem(PROFILE_KEY);
  }, []);

  const persistLogs = useCallback((next: LogMap) => {
    setLogs(next);
    if (typeof window !== "undefined") window.localStorage.setItem(LOG_KEY, JSON.stringify(next));
  }, []);

  const key = todayKey();
  const today = logs[key] ?? [];

  const addFood = useCallback(
    (entry: Omit<FoodLogEntry, "id" | "at">) => {
      const next: LogMap = {
        ...logs,
        [key]: [...(logs[key] ?? []), { ...entry, id: crypto.randomUUID(), at: Date.now() }],
      };
      persistLogs(next);
    },
    [logs, key, persistLogs],
  );

  const removeFood = useCallback(
    (id: string) => {
      persistLogs({ ...logs, [key]: (logs[key] ?? []).filter((f) => f.id !== id) });
    },
    [logs, key, persistLogs],
  );

  const updateFood = useCallback(
    (id: string, patch: Partial<Omit<FoodLogEntry, "id" | "at">>) => {
      const nextToday = (logs[key] ?? []).map((f) =>
        f.id === id
          ? {
              ...f,
              ...patch,
              calories: Number.isFinite(Number(patch.calories)) ? Number(patch.calories) : f.calories,
              protein: Number.isFinite(Number(patch.protein)) ? Number(patch.protein) : f.protein,
              carbs: Number.isFinite(Number(patch.carbs)) ? Number(patch.carbs) : f.carbs,
            }
          : f,
      );
      persistLogs({ ...logs, [key]: nextToday });
    },
    [logs, key, persistLogs],
  );

  const clearToday = useCallback(() => persistLogs({ ...logs, [key]: [] }), [logs, key, persistLogs]);

  const resetAll = useCallback(() => {
    setProfile(null);
    persistLogs({});
  }, [setProfile, persistLogs]);

  return { hydrated, profile, setProfile, today, addFood, updateFood, removeFood, clearToday, resetAll };
}