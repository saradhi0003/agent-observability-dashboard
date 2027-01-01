export function KpiCard({
  label,
  value,
  hint,
  testId,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  testId: string;
  tone?: "default" | "warn" | "danger" | "ok";
}) {
  const valueClass =
    tone === "danger"
      ? "text-rose-300"
      : tone === "warn"
        ? "text-amber-300"
        : tone === "ok"
          ? "text-teal-300"
          : "text-white";

  return (
    <article className="panel p-4" data-testid={testId}>
      <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
        {label}
      </p>
      <p className={`kpi-value mt-2 text-2xl font-semibold ${valueClass}`}>
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-[var(--muted)]">{hint}</p> : null}
    </article>
  );
}
