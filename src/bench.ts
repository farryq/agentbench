import fs from "node:fs";
import path from "node:path";

export interface BenchRow {
  id: string;
  pass?: boolean;
  output?: string;
  latencyMs?: number;
  costUsd?: number;
}

export interface LeaderboardEntry {
  model: string;
  totalCases: number;
  passRatePct: number;
  jsonValidPct: number;
  p50LatencyMs: number;
  p95LatencyMs: number;
  totalCostUsd: number;
  costPerPassUsd: number;
  compositeScore: number;
  rank: number;
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[idx];
}

function isJson(s?: string): boolean {
  if (!s) return false;
  try { JSON.parse(s); return true; } catch { return false; }
}

export function loadBenchFile(filePath: string): BenchRow[] {
  const raw = fs.readFileSync(filePath, "utf8").trim();
  if (!raw) return [];
  if (raw.startsWith("[")) return JSON.parse(raw) as BenchRow[];
  return raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => JSON.parse(l) as BenchRow);
}

export function buildLeaderboard(runs: Array<{ model: string; rows: BenchRow[] }>): LeaderboardEntry[] {
  const stats = runs.map(({ model, rows }) => {
    const n = Math.max(1, rows.length);
    const passes = rows.filter((r) => Boolean(r.pass)).length;
    const jsonOk = rows.filter((r) => isJson(r.output)).length;
    const lats = rows.map((r) => r.latencyMs ?? 0).filter((x) => x >= 0).sort((a, b) => a - b);
    const totalCostUsd = Number(rows.reduce((sum, r) => sum + (r.costUsd ?? 0), 0).toFixed(4));
    const passRatePct = rows.length ? Number(((passes / n) * 100).toFixed(1)) : 0;
    const jsonValidPct = rows.length ? Number(((jsonOk / n) * 100).toFixed(1)) : 0;
    const costPerPassUsd = passes > 0 ? Number((totalCostUsd / passes).toFixed(5)) : totalCostUsd;
    return {
      model,
      totalCases: rows.length,
      passRatePct,
      jsonValidPct,
      p50LatencyMs: percentile(lats, 50),
      p95LatencyMs: percentile(lats, 95),
      totalCostUsd,
      costPerPassUsd,
      compositeScore: 0,
      rank: 0,
    };
  });

  const maxP95 = Math.max(1, ...stats.map((s) => s.p95LatencyMs));
  const maxCost = Math.max(0.0001, ...stats.map((s) => s.totalCostUsd));

  for (const s of stats) {
    const speedScore = (1 - s.p95LatencyMs / maxP95) * 100;
    const costScore = (1 - s.totalCostUsd / maxCost) * 100;
    s.compositeScore = Number((s.passRatePct * 0.65 + speedScore * 0.2 + costScore * 0.15).toFixed(1));
  }

  stats.sort((a, b) => b.compositeScore - a.compositeScore);
  stats.forEach((s, i) => { s.rank = i + 1; });
  return stats;
}

export function buildDemoRuns(): Array<{ model: string; rows: BenchRow[] }> {
  return [
    {
      model: "claude-sonnet-4",
      rows: [
        { id: "1", pass: true, output: '{"ok":true}', latencyMs: 520, costUsd: 0.0031 },
        { id: "2", pass: true, output: '{"ok":true}', latencyMs: 680, costUsd: 0.0036 },
        { id: "3", pass: true, output: '{"ok":true}', latencyMs: 740, costUsd: 0.0040 },
      ],
    },
    {
      model: "gemini-2.5-flash",
      rows: [
        { id: "1", pass: true, output: '{"ok":true}', latencyMs: 210, costUsd: 0.0004 },
        { id: "2", pass: true, output: '{"ok":true}', latencyMs: 260, costUsd: 0.0005 },
        { id: "3", pass: false, output: "oops", latencyMs: 290, costUsd: 0.0005 },
      ],
    },
    {
      model: "gpt-4.1",
      rows: [
        { id: "1", pass: true, output: '{"ok":true}', latencyMs: 410, costUsd: 0.0022 },
        { id: "2", pass: true, output: '{"ok":true}', latencyMs: 460, costUsd: 0.0024 },
        { id: "3", pass: true, output: '{"ok":true}', latencyMs: 510, costUsd: 0.0025 },
      ],
    },
  ];
}

export function renderLeaderboardTerminal(entries: LeaderboardEntry[]): string {
  const lines = ["agentbench — Model Leaderboard (65% quality · 20% speed · 15% cost)", ""];
  for (const e of entries) {
    lines.push(
      `  #${e.rank} ${e.model.padEnd(18)} score=${String(e.compositeScore).padStart(4)} | pass=${e.passRatePct}% | json=${e.jsonValidPct}% | P95=${e.p95LatencyMs}ms | cost=$${e.totalCostUsd.toFixed(4)}`
    );
  }
  return lines.join("\n");
}

export function renderLeaderboardMarkdown(entries: LeaderboardEntry[]): string {
  const lines = [
    "### 🏆 agentbench Leaderboard",
    "",
    "| Rank | Model | Score | Pass Rate | JSON Valid | P50 / P95 | Cost | Cost / Pass |",
    "| :---: | :--- | ---: | ---: | ---: | ---: | ---: | ---: |",
  ];
  for (const e of entries) {
    lines.push(
      `| #${e.rank} | \`${e.model}\` | **${e.compositeScore}** | ${e.passRatePct}% | ${e.jsonValidPct}% | ${e.p50LatencyMs} / ${e.p95LatencyMs}ms | $${e.totalCostUsd.toFixed(4)} | $${e.costPerPassUsd.toFixed(5)} |`
    );
  }
  return lines.join("\n");
}

export function modelNameFromPath(p: string): string {
  return path.basename(p, path.extname(p));
}
