import Link from "next/link";

export default function NotFound() {
  return (
    <main className="panel px-6 py-12 text-center">
      <h2 className="text-xl font-semibold">Trace not found</h2>
      <p className="mt-2 text-sm text-[var(--muted)]">
        That identifier is not in the synthetic catalog.
      </p>
      <Link href="/sessions" className="mt-4 inline-block text-sm text-teal-200 hover:underline">
        Return to sessions
      </Link>
    </main>
  );
}
