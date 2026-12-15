import type { Metadata } from "next";
import { ApiHealthStatus } from "./api-health-status";

export const metadata: Metadata = {
  title: "System health",
};

export default function HealthPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-8 px-6 py-16">
      <header className="flex flex-col gap-2">
        <h1 className="text-brand-navy text-3xl font-bold">System health</h1>
        <p className="text-text-body">Status of the Nexora web application and API.</p>
      </header>

      <section
        aria-labelledby="web-status-heading"
        className="rounded-card border-border bg-surface shadow-subtle border p-6"
      >
        <h2 id="web-status-heading" className="text-brand-navy text-lg font-semibold">
          Web application
        </h2>
        <p className="text-text-body mt-2">Running. This page rendered successfully.</p>
      </section>

      <section
        aria-labelledby="api-status-heading"
        className="rounded-card border-border bg-surface shadow-subtle border p-6"
      >
        <h2 id="api-status-heading" className="text-brand-navy text-lg font-semibold">
          API
        </h2>
        <ApiHealthStatus />
      </section>
    </main>
  );
}
