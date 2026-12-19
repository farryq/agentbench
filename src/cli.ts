import { buildDemoRuns, buildLeaderboard, loadBenchFile, modelNameFromPath, renderLeaderboardMarkdown, renderLeaderboardTerminal } from "./bench.js";

function main(): void {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
    console.log(`agentbench v0.1.0 — Local AI Agent & LLM benchmark leaderboard aggregator

Usage:
  agentbench <run1.jsonl> <run2.jsonl> [run3.jsonl...] [--markdown] [--json]
  agentbench --demo [--markdown] [--json]`);
    return;
  }

  const runs = args.includes("--demo")
    ? buildDemoRuns()
    : args.filter((a) => !a.startsWith("-")).map((f) => ({ model: modelNameFromPath(f), rows: loadBenchFile(f) }));

  if (runs.length === 0) {
    console.error("Error: provide one or more JSONL run files or --demo");
    process.exitCode = 2;
    return;
  }

  const board = buildLeaderboard(runs);
  if (args.includes("--json")) console.log(JSON.stringify(board, null, 2));
  else if (args.includes("--markdown")) console.log(renderLeaderboardMarkdown(board));
  else console.log(renderLeaderboardTerminal(board));
}

main();
