# agentbench

[![npm version](https://img.shields.io/npm/v/@farryq/agentbench.svg)](https://www.npmjs.com/package/@farryq/agentbench)
[![CI](https://github.com/farryq/agentbench/actions/workflows/ci.yml/badge.svg)](https://github.com/farryq/agentbench/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Zero-dependency **local AI Agent & LLM benchmark leaderboard aggregator** — ingest multiple JSONL eval runs and rank models by composite score (65% pass rate · 20% P95 latency · 15% cost), JSON validity, and cost-per-pass.

## Quick Start

```bash
npx @farryq/agentbench gpt-4.1.jsonl claude-sonnet-4.jsonl gemini-2.5-flash.jsonl --markdown
npx @farryq/agentbench --demo
```

## GitHub Actions

```yaml
- uses: farryq/agentbench@v0.4.0
  with:
    runs: "gpt-4.1.jsonl claude-sonnet-4.jsonl"
    weights: "0.65,0.2,0.15"
    markdown-summary: "true"
```

## License

MIT © farryq
