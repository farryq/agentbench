import { describe, expect, it } from "vitest";
import { buildDemoRuns, buildLeaderboard, renderLeaderboardCsv } from "../src/bench.js";

describe("agentbench v0.3.0 CSV exporter", () => {
  it("exports RFC-4180 CSV leaderboard with headers and ranked rows", () => {
    const board = buildLeaderboard(buildDemoRuns());
    const csv = renderLeaderboardCsv(board);
    const lines = csv.trim().split("\n");
    expect(lines[0]).toContain("rank,model,composite_score,pass_rate_pct");
    expect(lines.length).toBe(board.length + 1);
  });
});
