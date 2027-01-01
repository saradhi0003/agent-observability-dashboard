import { Suspense, type ReactNode } from "react";
import { NavLinks } from "./NavLinks";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-[var(--line)] bg-[#080d16]/90 px-5 py-5 lg:border-b-0 lg:border-r lg:py-6">
        <div className="mb-5 lg:mb-8">
          <p className="text-[11px] uppercase tracking-[0.22em] text-teal-300">
            Northline Harbor
          </p>
          <h1 className="mt-2 text-xl font-semibold">Harborlight</h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Agent observability for synthetic fleet traces
          </p>
        </div>
        <Suspense fallback={<div className="text-sm text-[var(--muted)]">Loading nav…</div>}>
          <NavLinks />
        </Suspense>
        <p className="mt-8 text-[11px] leading-5 text-[var(--muted)]">
          Demo data only. No live customer traffic is loaded.
        </p>
      </aside>
      <div className="min-w-0 px-5 py-6 lg:px-8">{children}</div>
    </div>
  );
}
