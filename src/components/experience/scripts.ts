import type { TermLine } from "@/components/motion/Terminal";

export type HighlightItem = {
  label: string;
  body: string;
  isNext: boolean;
};

/** Split "Label: rest" bullets. Lines without a colon fall back to a generic label. */
export function parseHighlights(lines: string[]): HighlightItem[] {
  return lines.map((line) => {
    const i = line.indexOf(":");
    const label = i > -1 ? line.slice(0, i).trim() : "Highlight";
    const body = i > -1 ? line.slice(i + 1).trim() : line.trim();
    return { label, body, isNext: /^next/i.test(label) };
  });
}

const SCRIPTS: Record<string, TermLine[]> = {
  rbac: [
    { kind: "cmd", text: "pg roles grant analyst --scope=read" },
    { kind: "out", text: "↳ resolving org policy… 3 services, 2 members" },
    { kind: "out", text: "↳ syncing permissions to console + OpenAPI" },
    { kind: "ok", text: "✓ policy applied to console + OpenAPI" },
  ],
  walshadow: [
    { kind: "cmd", text: "walshadow stream --from postgres --to clickhouse" },
    { kind: "muted", text: "  slot walshadow_01 · publication all_tables" },
    { kind: "out", text: "↳ lsn 0/3A1F2C8 · 12,480 rows/s" },
    { kind: "out", text: "↳ lag 180ms · 4 tables in sync" },
    { kind: "ok", text: "✓ replicating — analytics are live" },
  ],
  multicloud: [
    { kind: "cmd", text: "pg create --cloud aws --region us-east-1" },
    { kind: "ok", text: "✓ pg-orders ready on aws/us-east-1 (38s)" },
    { kind: "cmd", text: "pg create --cloud gcp --region us-central1" },
    { kind: "ok", text: "✓ pg-orders-eu ready on gcp/us-central1 (41s)" },
  ],
  observability: [
    { kind: "cmd", text: "pg insights --top 3" },
    { kind: "muted", text: "  query                         calls   p95" },
    { kind: "out", text: "  SELECT * FROM orders WHERE…   18.2k   42ms" },
    { kind: "out", text: "  UPDATE carts SET qty = …       6.1k   11ms" },
    { kind: "out", text: "  INSERT INTO events (…)         4.9k    3ms" },
    { kind: "ok", text: "✓ 1 index suggestion available" },
  ],
  onboarding: [
    { kind: "cmd", text: "pg init --sample-data" },
    { kind: "out", text: "↳ provisioning service… loading 1.2M rows" },
    { kind: "out", text: "↳ opening SQL console" },
    { kind: "ok", text: "✓ first query in 42s" },
  ],
  integrations: [
    { kind: "cmd", text: "vercel integration add clickhouse-postgres" },
    { kind: "out", text: "↳ linking project · injecting DATABASE_URL" },
    { kind: "out", text: "↳ deletion protection: on · audit log: on" },
    { kind: "ok", text: "✓ connected — redeploy to pick it up" },
  ],
  next: [
    { kind: "cmd", text: "pg branch create feature/login --from main" },
    { kind: "out", text: "↳ snapshotting main @ lsn 0/5B00A10" },
    { kind: "ok", text: "✓ branched in 1.2s (copy-on-write)" },
    { kind: "muted", text: "  # coming soon" },
  ],
};

export function scriptFor(item: HighlightItem): TermLine[] {
  if (item.isNext) return SCRIPTS.next;
  const key = item.label.toLowerCase().replace(/[^a-z]/g, "");
  return (
    SCRIPTS[key] ?? [
      { kind: "cmd", text: `pg describe ${key || "feature"}` },
      { kind: "out", text: `↳ ${item.body}` },
      { kind: "ok", text: "✓ shipped" },
    ]
  );
}
