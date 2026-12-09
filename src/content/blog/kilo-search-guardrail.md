---
title: "A search guardrail for Kilo CLI"
description: "The merged Kilo integration steers symbol searches toward TokenSave while preserving native search for other tasks."
date: 2026-12-09
tags: [agents, kilo]
---

Kilo CLI is joining the agents that can use TokenSave's search guardrail. The decision logic and managed plugin have been merged, but the integration is not yet included in a published TokenSave CLI release as of 9 December 2026. This is a development preview.

## How it works

The managed Kilo plugin intercepts native `grep`, `glob` and `bash` tool calls through Kilo's `tool.execute.before` hook. For eligible code-symbol searches in indexed projects, TokenSave can block the native request and direct the agent to `tokensave_search` or `tokensave_files`.

MCP calls, documentation searches, supported native fallback paths and unrelated tools are not blocked by this adapter. Malformed requests and an unavailable hook binary fail open.

## Installation and control

Once a CLI version containing the integration is available, `tokensave install --agent kilo` installs the managed plugin at `~/.config/kilo/plugin/tokensave.ts`. Installation preserves user-owned files, and uninstall removes only the managed plugin. `tokensave doctor --agent kilo` checks the plugin against the registered binary.

Set `TOKENSAVE_DISABLE_GREP_HOOK=1` in the environment launching Kilo to disable the guardrail.

The earlier Kilo rules and tool permissions are already described in the [rc.4 release notes](https://github.com/tokensave-dev/tokensave-cli/releases/tag/v8.0.0-rc.4); the new plugin is a separate change.

Read the [MCP implementation](https://github.com/tokensave-dev/tokensave-mcp/pull/27), [CLI integration](https://github.com/tokensave-dev/tokensave-cli/pull/1393) and [tracking issue](https://github.com/tokensave-dev/tokensave-cli/issues/1392) for details. No measured token-saving claim is made for this integration.
