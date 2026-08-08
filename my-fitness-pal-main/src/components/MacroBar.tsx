export function MacroBar({
  label,
  value,
  target,
  unit,
  tone = "warm",
}: {
  label: string;
  value: number;
  target: number;
  unit: string;
  tone?: "warm" | "fresh";
}) {
  const safeValue = Number.isFinite(Number(value)) ? Number(value) : 0;
  const safeTarget = Number.isFinite(Number(target)) && Number(target) > 0 ? Number(target) : 0;
  const pct = safeTarget > 0 ? Math.min(100, Math.max(0, Math.round((safeValue / safeTarget) * 100))) : 0;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between text-sm">
        <span className="font-bold">{label}</span>
        <span className="text-muted-foreground">
          {Math.round(safeValue)} / {Math.round(safeTarget)} {unit}
        </span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={`h-full rounded-full transition-[width] duration-500 ease-out ${
            tone === "warm" ? "gradient-warm" : "gradient-fresh"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{pct}% of today's target</p>
    </div>
  );
}