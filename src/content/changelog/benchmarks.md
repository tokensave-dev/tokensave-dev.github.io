---
product: TokenSave benchmarks
versioned: false
date: 2026-12-07
sourceUrl: https://github.com/tokensave-dev/tokensave-benchmarks/blob/main/CHANGELOG.md
order: 3
---

The benchmark suite is not versioned: it runs from the `main` branch of [tokensave-benchmarks](https://github.com/tokensave-dev/tokensave-benchmarks), and every result records the exact build and hardware it ran on. The latest changes on `main` ([pull request #1](https://github.com/tokensave-dev/tokensave-benchmarks/pull/1)):

### Added

- **Standalone `tokensave-bench` runner.** Drives published `tokensave-core`
  (`0.1.5`) and `tokensave-mcp` (`0.2.1`) directly in-process with zero
  dependency on the `tokensave` CLI crate, or measures an external binary
  through `--external-bin` / `TOKENSAVE_BIN`. Supports `lite`, `medium` and
  `full` language feature tiers, both the published crates.io `libsql 0.10.0`
  backend and the patched vendored `libsql 0.10.0` backend
  (`--config .cargo/patched-libsql.toml`), strict sandboxed environment
  isolation (`IsolatedEnv`, with telemetry and update checks disabled), and
  subcommands for retrieval (`retrieval`), baseline comparison (`compare`), MCP
  latency (`mcp`), indexing and sync (`index`) and CLI-compatible harness
  dispatch.
- **Migrated benchmark suites and methodological guards.** Hosts the Criterion
  micro-benchmarks (`large_repos`, `db_workloads`, `language_detection`),
  single-file extractor micro-benchmark (`bench_extract`), libSQL/Turso FTS
  compatibility probes (`benchmarks/db-compat/`), multi-repository retrieval
  harness (`benchmarks/retrieval/`), MCP startup and footprint probes, CPU and
  RAM contention profiles, resource-management micro-harnesses, LSP
  resolver-precision harness (`scripts/resolver-precision/`), competitor
  comparisons (`Token-Savior`, `Graphify`, `tsbench`) and end-to-end Claude Code
  workflow harness (`scripts/agent-bench/`). Enforces pinned repository commits,
  strict failure exclusion from timing samples, separate direct handler vs
  in-process MCP vs stdio JSON-RPC round-trip latency, child RSS and Linux PSS
  reporting, retrieval quality guards and graph SHA-256 determinism checks; see
  [METHODOLOGY.md](https://github.com/tokensave-dev/tokensave-benchmarks/blob/main/METHODOLOGY.md).
- **Immutable historical archive and 7.19.1 baseline.** Preserves prior
  measurements from `tokensave-cli` unmodified under
  [historical/](https://github.com/tokensave-dev/tokensave-benchmarks/blob/main/historical/INDEX.md),
  including the December 6, 2026 `TokenSave 7.19.1` retrieval baseline under
  `historical/retrieval/2026-12-06-tokensave-7.19.1/`.
- **Result schemas and CI regression workflows.** Publishes versioned consumer
  schemas ([benchmark-result.v1.schema.json](https://github.com/tokensave-dev/tokensave-benchmarks/blob/main/schemas/benchmark-result.v1.schema.json)
  and [website-benchmarks.v1.schema.json](https://github.com/tokensave-dev/tokensave-benchmarks/blob/main/schemas/website-benchmarks.v1.schema.json))
  alongside pull-request smoke checks across backend and feature-tier
  combinations, weekly scheduled regression runs and manual `workflow_dispatch`
  runs.
