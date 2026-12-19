import { describe, expect, it } from "vitest";
import { buildDemoRuns, buildLeaderboard, renderLeaderboardMarkdown } from "../src/index.js";

describe("agentbench v0.1.0", () => {
  it("ranks multiple model eval runs by composite score and renders Markdown table", () => {
    const board = buildLeaderboard(buildDemoRuns());
    expect(board).toHaveLength(3);
    expect(board[0].rank).toBe(1);
    expect(board[0].model).toBe("gpt-4.1"); // 100% pass, faster & cheaper than sonnet-4
    expect(renderLeaderboardMarkdown(board)).toContain("### 🏆 agentbench Leaderboard");
  });
});
