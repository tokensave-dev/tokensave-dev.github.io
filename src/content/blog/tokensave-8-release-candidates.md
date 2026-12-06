---
title: "TokenSave 8.0 release candidates: one engine, several repositories"
description: "The TokenSave engine, MCP server and agent plugins now live in their own repositories. TokenSave CLI 8.0.0-rc.2 is the first build to use them."
date: 2026-12-06
tags: [release, architecture]
---

TokenSave CLI 8.0.0 is in release candidate. The second candidate,
[v8.0.0-rc.2](https://github.com/tokensave-dev/tokensave-cli/releases/tag/v8.0.0-rc.2),
was published on 5 December 2026. The latest stable release is still
[v7.19.1](https://github.com/tokensave-dev/tokensave-cli/releases/tag/v7.19.1).

The main change in 8.0 is under the hood: the code that used to live in one
repository is now split into separate projects in the
[tokensave-dev](https://github.com/tokensave-dev) organization.

## Where things live now

- **[tokensave-core](https://github.com/tokensave-dev/tokensave-core)** is the
  shared Rust engine: extraction for 50+ languages, symbol resolution, the code
  graph, incremental sync, graph queries and context assembly. It was extracted
  from TokenSave CLI 7.18.1.
- **[tokensave-mcp](https://github.com/tokensave-dev/tokensave-mcp)** holds the
  MCP server, the agent hooks, the cross-project registry and the dependency
  vulnerability report. It was extracted from TokenSave CLI 8.0.0-rc.2.
- **[tokensave-plugins](https://github.com/tokensave-dev/tokensave-plugins)**
  holds native agent plugins. A Claude Code plugin is available as a preview;
  plugins for other agents are planned.
- **[tokensave-cli](https://github.com/tokensave-dev/tokensave-cli)** remains
  the command-line tool you install, and it now builds on the crates above.

## What it means for you

Nothing changes in how you install or use TokenSave: the CLI commands and the
MCP tools stay the same. The split lets other tools embed the engine directly
and lets agent plugins ship on their own schedule.

The public APIs of `tokensave-core` and `tokensave-mcp` are not stable yet.
If you try a release candidate and something breaks, please
[open an issue](https://github.com/tokensave-dev/tokensave-cli/issues).
