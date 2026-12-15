"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchApiHealth } from "@/lib/api/health";
import { env } from "@/lib/env";

export function ApiHealthStatus() {
  const query = useQuery({
    queryKey: ["health", "api"],
    queryFn: ({ signal }) => fetchApiHealth(signal),
    retry: 1,
  });

  if (query.isPending) {
    return (
      <p role="status" className="text-text-body mt-2">
        Checking the API…
      </p>
    );
  }

  if (query.isError) {
    return (
      <p role="alert" className="rounded-control bg-danger-soft text-danger-text mt-2 px-4 py-3">
        {query.error.message}
      </p>
    );
  }

  const health = query.data;
  const rows: Array<[string, string]> = [
    ["Status", health.status],
    ["Service", health.service],
    ["Version", health.version],
    ["Uptime", `${health.uptimeSeconds} s`],
    ["Checked at", new Date(health.timestamp).toLocaleString()],
    ["API base URL", env.NEXT_PUBLIC_API_URL],
  ];

  return (
    <dl className="mt-4 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-brand-navy font-semibold">{label}</dt>
          <dd className="text-text-body break-all">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
