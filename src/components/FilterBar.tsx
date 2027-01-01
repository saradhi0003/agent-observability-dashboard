import { titleCaseAgent } from "@/lib/format";
import type { DashboardFilters } from "@/lib/types";

export function FilterBar({
  filters,
  agents,
  models,
  action,
}: {
  filters: DashboardFilters;
  agents: string[];
  models: string[];
  action: string;
}) {
  return (
    <form
      action={action}
      method="get"
      className="panel grid gap-3 p-4 sm:grid-cols-2 2xl:grid-cols-6"
      data-testid="filter-bar"
    >
      <label className="text-xs text-[var(--muted)]">
        Agent involved
        <select
          name="agent"
          defaultValue={filters.agent}
          className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[#0b1220] px-3 py-2 text-sm text-white"
          data-testid="filter-agent"
        >
          <option value="">All agents</option>
          {agents.map((agent) => (
            <option key={agent} value={agent}>
              {titleCaseAgent(agent)}
            </option>
          ))}
        </select>
      </label>
      <label className="text-xs text-[var(--muted)]">
        Status
        <select
          name="status"
          defaultValue={filters.status}
          className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[#0b1220] px-3 py-2 text-sm text-white"
          data-testid="filter-status"
        >
          <option value="all">All statuses</option>
          <option value="ok">OK</option>
          <option value="error">Failed</option>
        </select>
      </label>
      <label className="text-xs text-[var(--muted)]">
        Model
        <select
          name="model"
          defaultValue={filters.model}
          className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[#0b1220] px-3 py-2 text-sm text-white"
          data-testid="filter-model"
        >
          <option value="">All models</option>
          {models.map((model) => (
            <option key={model} value={model}>
              {model}
            </option>
          ))}
        </select>
      </label>
      <label className="text-xs text-[var(--muted)]">
        From
        <input
          type="date"
          name="from"
          defaultValue={filters.from}
          className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[#0b1220] px-3 py-2 text-sm text-white"
        />
      </label>
      <label className="text-xs text-[var(--muted)]">
        To
        <input
          type="date"
          name="to"
          defaultValue={filters.to}
          className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[#0b1220] px-3 py-2 text-sm text-white"
        />
      </label>
      <label className="text-xs text-[var(--muted)] sm:col-span-2 2xl:col-span-2">
        Search
        <div className="mt-1 flex gap-2">
          <input
            type="search"
            name="q"
            defaultValue={filters.query}
            placeholder="Session, trace, or error"
            className="min-w-0 flex-1 rounded-lg border border-[var(--line)] bg-[#0b1220] px-3 py-2 text-sm text-white"
            data-testid="filter-query"
          />
          <button
            type="submit"
            className="rounded-lg bg-teal-300 px-3 py-2 text-sm font-medium text-slate-950"
          >
            Apply
          </button>
        </div>
      </label>
    </form>
  );
}
