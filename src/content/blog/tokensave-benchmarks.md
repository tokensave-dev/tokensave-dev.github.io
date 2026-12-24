---
title: "TokenSave benchmarks move to a standalone repository"
description: "TokenSave's benchmark runner, suites, methodology and historical baselines now live in tokensave-benchmarks, driving tokensave-core and tokensave-mcp directly."
date: 2026-12-07
tags: [benchmarks, architecture]
---

TokenSave's benchmark suite now lives in its own repository,
[tokensave-benchmarks](https://github.com/tokensave-dev/tokensave-benchmarks),
merged in [pull request #1](https://github.com/tokensave-dev/tokensave-benchmarks/pull/1)
on 7 December 2026. The suite is not versioned or released: it runs from
`main` against the pre-1.0
[tokensave-core 0.1.5](https://crates.io/crates/tokensave-core/0.1.5) and
[tokensave-mcp 0.2.1](https://crates.io/crates/tokensave-mcp/0.2.1) crates.

Following the [TokenSave 8.0 repository split](/blog/tokensave-8-release-candidates/),
benchmarking no longer depends on the `tokensave` CLI crate.

## What changed

- **Standalone `tokensave-bench` runner.** Built from
  [`src/`](https://github.com/tokensave-dev/tokensave-benchmarks/tree/main/src),
  `tokensave-bench` drives `tokensave-core` and `tokensave-mcp` in-process, or
  measures an installed CLI binary via `--external-bin` and `TOKENSAVE_BIN`. It
  supports the `lite`, `medium` and `full` language feature tiers and both the
  published crates.io `libsql 0.10.0` backend and the patched vendored `libsql`
  configuration, recording the exact build and hardware manifest in every output.
- **Unified benchmark suites.** Criterion micro-benchmarks
  ([`benches/`](https://github.com/tokensave-dev/tokensave-benchmarks/tree/main/benches)),
  multi-repository retrieval
  ([`benchmarks/retrieval/`](https://github.com/tokensave-dev/tokensave-benchmarks/tree/main/benchmarks/retrieval)),
  MCP startup and footprint probes, CPU and memory contention profiles, LSP
  resolver-precision checks
  ([`scripts/resolver-precision/`](https://github.com/tokensave-dev/tokensave-benchmarks/tree/main/scripts/resolver-precision))
  and the end-to-end agent workflow harness
  ([`scripts/agent-bench/`](https://github.com/tokensave-dev/tokensave-benchmarks/tree/cfbefa4332038b65a9d9663624dac9f7f5499df1/scripts/agent-bench))
  now run from one repository with automated pull-request smoke checks and
  weekly scheduled regression workflows.
- **Audited methodology and schemas.**
  [METHODOLOGY.md](https://github.com/tokensave-dev/tokensave-benchmarks/blob/main/METHODOLOGY.md)
  pins target repository commits, excludes failed calls from timing samples,
  separates direct tool-handler latency from in-process and stdio JSON-RPC
  round-trips, verifies graph SHA-256 determinism, and defines versioned export
  schemas in [`schemas/`](https://github.com/tokensave-dev/tokensave-benchmarks/tree/main/schemas).
- **Immutable historical baselines.** Prior measurements from `tokensave-cli`
  are preserved unchanged under
  [`historical/`](https://github.com/tokensave-dev/tokensave-benchmarks/blob/main/historical/INDEX.md),
  including the 6 December 2026
  [TokenSave 7.19.1](https://github.com/tokensave-dev/tokensave-cli/releases/tag/v7.19.1)
  retrieval baseline used to check 8.0 release candidates against the last
  single-crate release.

## Why it matters

Every run executes inside an isolated environment with its own `HOME`, `XDG_*`
and `.tokensave` directories, and with telemetry, update checks and
auto-initialization turned off, so running the suite locally never modifies
your `~/.tokensave` state, Git hooks or registered projects. Keeping the runner,
raw schemas and methodology in a dedicated repository also makes every figure
published on the [Benchmarks](/benchmarks/) page reproducible from a single
checkout.

## How to try it

Clone [tokensave-dev/tokensave-benchmarks](https://github.com/tokensave-dev/tokensave-benchmarks)
and follow the [Quick Start](https://github.com/tokensave-dev/tokensave-benchmarks#quick-start)
in its README to build `tokensave-bench` and run the retrieval, indexing or MCP
suites against any local checkout or installed `tokensave` binary. If you find
a measurement bug or want to propose a new workload,
[open an issue](https://github.com/tokensave-dev/tokensave-benchmarks/issues).
