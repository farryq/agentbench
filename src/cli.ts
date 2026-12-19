import fs from "node:fs";
import path from "node:path";
import {
  buildDemoRuns,
  buildLeaderboard,
  loadBenchFile,
  modelNameFromPath,
  renderLeaderboardHtml,
  renderLeaderboardMarkdown,
  renderLeaderboardTerminal,
  type ScoreWeights,
} from "./bench.js";

function argVal(args: string[], flag: string): string | undefined {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : undefined;
}

function main(): void {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
    console.log(`agentbench v0.2.0 — Local AI Agent & LLM benchmark leaderboard aggregator

Usage:
  agentbench <run1.jsonl> <run2.jsonl> [run3.jsonl...] [--weights 0.65,0.2,0.15] [--html <report.html>] [--markdown] [--json]
  agentbench --demo [--weights 0.65,0.2,0.15] [--html <report.html>] [--markdown] [--json]`);
    return;
  }

  const weightsRaw = argVal(args, "--weights");
  let weights: ScoreWeights | undefined;
  if (weightsRaw) {
    const [q, s, c] = weightsRaw.split(",").map(Number);
    if ([q, s, c].every((n) => Number.isFinite(n) && n >= 0)) {
      weights = { quality: q, speed: s, cost: c };
    }
  }

  const flagsWithValues = new Set(["--weights", "--html"]);
  const runs = args.includes("--demo")
    ? buildDemoRuns()
    : args
        .filter((a, i) => !a.startsWith("-") && !flagsWithValues.has(args[i - 1] ?? ""))
        .map((f) => ({ model: modelNameFromPath(f), rows: loadBenchFile(f) }));

  if (runs.length === 0) {
    console.error("Error: provide one or more JSONL run files or --demo");
    process.exitCode = 2;
    return;
  }

  const board = buildLeaderboard(runs, weights);
  const htmlPath = argVal(args, "--html");
  if (htmlPath) {
    const dest = path.resolve(htmlPath);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, renderLeaderboardHtml(board), "utf8");
    console.log(`Wrote HTML leaderboard to ${htmlPath}`);
  } else if (args.includes("--json")) {
    console.log(JSON.stringify(board, null, 2));
  } else if (args.includes("--markdown")) {
    console.log(renderLeaderboardMarkdown(board));
  } else {
    console.log(renderLeaderboardTerminal(board));
  }
}

main();
