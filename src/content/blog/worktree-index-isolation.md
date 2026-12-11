---
title: "Isolating TokenSave indexes for parallel Git worktrees"
description: "A development preview of repository-scoped checkout identity, strict worktree isolation and concurrency regression testing in tokensave-core."
date: 2026-12-09
tags: [architecture, worktrees, agents]
---

Parallel coding agents often use separate Git worktrees of the same repository. Each checkout may have different branches, staged changes and untracked files. A code graph from another checkout can therefore give an agent the wrong context.

On 9 December 2026, three related core pull requests merged to establish a stricter foundation for worktree isolation. These changes are not yet available in a published CLI release.

## Separate checkouts, separate indexes

The design identifies a repository through its canonical Git common directory and a checkout through its canonical top-level directory, not its branch name. Detached HEAD and path aliases are covered, while independent clones remain separate.

In core, an uninitialized linked worktree no longer implicitly borrows the main checkout's index. Sharing is an explicit opt-in via `share_with_worktrees`, and borrowed answers retain provenance. The engine remains embedded, with WAL snapshot reads and writes serialized per database rather than a global daemon.

## Testing parallel agents

The new regression suite exercises 1, 2, 4 and 8 agents across nested, external and detached worktrees. It compares each index against an independent rebuild and tests concurrent reads, syncs and recovery from a killed writer. This work also fixed a Windows lock-reclamation bug.

## What comes next

Automatic initialization with snapshot seeding and delta synchronization is still under development in [core PR #44](https://github.com/tokensave-dev/tokensave-core/pull/44). The design measurements showed copy-and-sync saving 45–51% of indexing time for one checkout in two runs on an eight-CPU host using tokensave-core as the dataset; the savings decreased with more concurrent agents. These are engineering measurements, not guaranteed user results.

Host integration in the CLI and MCP server remains necessary before the full workflow ships. No claim is made that automatic initialization is already released.

Read [ADR 0001](https://github.com/tokensave-dev/tokensave-core/pull/41), the [isolation implementation](https://github.com/tokensave-dev/tokensave-core/pull/42) and the [concurrency tests](https://github.com/tokensave-dev/tokensave-core/pull/43) for the merged work.
