---
title: "A search guardrail for Kilo CLI"
description: "TokenSave’s fifth 8.0 release candidate redirects Kilo CLI symbol searches to the code graph while preserving native search for documentation."
date: 2026-12-11
tags: [agents, kilo, release]
---

TokenSave’s search guardrail for Kilo CLI is available in the fifth 8.0 release candidate. When Kilo tries an eligible native search for a code symbol in an indexed project, the guardrail gives it a concrete next step in TokenSave’s graph. [RC5 changelog](https://github.com/tokensave-dev/tokensave-cli/blob/v8.0.0-rc.5/CHANGELOG.md#800-rc5---2026-12-10)

## What happens when Kilo searches

The managed plugin checks Kilo’s native `grep`, `glob` and `bash` calls through its pre-tool hook. A symbol search might get a redirect to `tokensave_search` to find definitions. A search limited to Markdown can run through Kilo’s native tool. Other MCP calls and unrelated tools pass through, and Kilo can continue with its original call if the TokenSave executable is unavailable. [CLI integration and live Kilo checks](https://github.com/tokensave-dev/tokensave-cli/pull/1393) · [Shared guardrail logic](https://github.com/tokensave-dev/tokensave-mcp/pull/27)

That distinction matters when a session moves between source code and release notes. The same agent can use the graph to find a function and use its usual text search to find a sentence in the docs. The live checks for the integration exercised both paths in Kilo CLI 7.8.40. [Live verification](https://github.com/tokensave-dev/tokensave-cli/pull/1393)

## Try it in the release candidate

Install RC5 using the prerelease instructions, then run `tokensave install --agent kilo` and start a fresh Kilo session. Run `tokensave doctor --agent kilo` to see whether the managed plugin matches the registered binary. To disable the guardrail, set `TOKENSAVE_DISABLE_GREP_HOOK=1` in the environment that launches Kilo. The release page lists packages by platform. [RC5 downloads](https://github.com/tokensave-dev/tokensave-cli/releases/tag/v8.0.0-rc.5) · [Prerelease installation](https://github.com/tokensave-dev/tokensave-cli/blob/v8.0.0-rc.5/docs/guide/INSTALLATION.md#release-candidates) · [Agent integration guide](https://github.com/tokensave-dev/tokensave-cli/blob/v8.0.0-rc.5/docs/guide/AGENT-INTEGRATIONS.md)
