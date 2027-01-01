export function StatusBadge({ status }: { status: "ok" | "error" | string }) {
  const error = status === "error" || status === "STATUS_CODE_ERROR";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
        error
          ? "bg-rose-500/15 text-rose-300"
          : "bg-emerald-500/15 text-emerald-300"
      }`}
    >
      {error ? "Failed" : "OK"}
    </span>
  );
}
