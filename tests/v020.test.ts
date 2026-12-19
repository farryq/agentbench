import { describe, expect, it } from "vitest";
import { buildDemoRuns, buildLeaderboard, renderLeaderboardHtml } from "../src/index.js";

describe("agentbench v0.2.0 — custom weights & HTML leaderboard", () => {
  it("supports speed/cost-heavy weights and escapes HTML output", () => {
    const fastBoard = buildLeaderboard(buildDemoRuns(), { quality: 0.2, speed: 0.5, cost: 0.3 });
    expect(fastBoard[0].model).toBe("gemini-2.5-flash");

    const html = renderLeaderboardHtml(fastBoard, "Board <script>x</script>");
    expect(html).toContain("<!doctype html>");
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });
});
