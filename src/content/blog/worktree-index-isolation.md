---
title: "Keeping TokenSave indexes scoped to Git worktrees"
description: "A development preview of how TokenSave distinguishes linked checkouts and tests that concurrent agents see the right code."
date: 2026-12-11
tags: [architecture, worktrees, agents]
draft: true
---

Two agents can work from the same Git repository and see different source files. One may be on a detached HEAD with an untracked test, while the other has a staged rename. TokenSave’s worktree isolation work makes the checkout itself the boundary for graph queries. [Worktree design](https://github.com/tokensave-dev/tokensave-core/pull/41) · [Core isolation](https://github.com/tokensave-dev/tokensave-core/pull/42)

## How checkout selection works

Core uses the checkout path to distinguish linked worktrees, including checkouts on detached HEAD. A worktree with its own index answers from that index. To deliberately share an index with an uninitialized worktree, the indexed checkout can opt in through `share_with_worktrees`. Shared results carry a notice naming the indexed checkout. [Core sharing policy](https://github.com/tokensave-dev/tokensave-core/pull/42) · [MCP startup behavior and provenance](https://github.com/tokensave-dev/tokensave-mcp/pull/35)

A fresh checkout has its own lifecycle, too. Core can initialize its index on demand when host policy allows it. The merged lifecycle changes coordinate concurrent initialization, preserve the destination’s configuration and handle abandoned locks. [Index lifecycle](https://github.com/tokensave-dev/tokensave-core/pull/44) · [Initialization policy and lock ownership](https://github.com/tokensave-dev/tokensave-core/pull/49)

## What we verified and what RC5 ships

The regression suite exercises diverging linked worktrees, concurrent synchronization and queries, writer crash recovery, and worktree removal. It compares indexed graph contents with an independent rebuild to check that results stay with the correct checkout. [Core concurrency tests](https://github.com/tokensave-dev/tokensave-core/pull/43)

RC5 includes Core’s isolation policy. The MCP startup fix merged after RC5, after an uninitialized linked worktree was shown to receive results from the main checkout even with sharing disabled. The merged fix was tested over real MCP stdio on Linux with nested and external detached worktrees. It also covers explicit index selection and intentional sharing. [RC5 changelog](https://github.com/tokensave-dev/tokensave-cli/blob/v8.0.0-rc.5/CHANGELOG.md#800-rc5---2026-12-10) · [MCP reproduction and validation](https://github.com/tokensave-dev/tokensave-mcp/pull/35)

If you are evaluating parallel worktrees on RC5, initialize each checkout separately and start its agent there. The complete MCP behavior in this preview requires a CLI release carrying the follow-up fix. [RC5 indexing guide](https://github.com/tokensave-dev/tokensave-cli/blob/v8.0.0-rc.5/docs/guide/INDEXING.md) · [MCP follow-up](https://github.com/tokensave-dev/tokensave-mcp/pull/35)
