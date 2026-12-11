---
title: "See what a C# or Rust type calls across files"
description: "TokenSave’s fifth 8.0 release candidate gathers outgoing calls across C# partial types and Rust implementation blocks."
date: 2026-12-11
tags: [release, code-graph, csharp, rust]
---

Ask `tokensave_callees` about a type in TokenSave 8.0.0’s fifth release candidate and you’ll get the calls its members make. For a C# partial type or a Rust type with several implementation blocks, that view can span files. [RC5 changelog](https://github.com/tokensave-dev/tokensave-cli/blob/v8.0.0-rc.5/CHANGELOG.md#800-rc5---2026-12-10)

## Follow the dependency back to a method

Suppose a C# partial class called `InvoiceService` puts invoice creation and invoice delivery in separate files. A type-level query gathers the calls from both parts. Within each result, a target called by two methods appears once, and `via` names the methods that call it directly. For targets reached deeper in the call chain, `reached_via` names the members whose paths lead there. If the search returns both declarations as separate matches, each shows the combined calls. An agent tracing the service can use that evidence to pick the next call site to read. [Type-level query implementation](https://github.com/tokensave-dev/tokensave-mcp/pull/28) · [Call graph guide](https://github.com/tokensave-dev/tokensave-cli/blob/v8.0.0-rc.5/docs/guide/MCP-TOOLS.md#call-graph--impact)

Getting the right declarations matters when two types share a name. C# partial declarations are grouped within their namespace. In Rust, the graph can connect an `impl` block in another file to the type identified by that file’s imports. That keeps the methods of similarly named types apart. [Rust declaration links](https://github.com/tokensave-dev/tokensave-core/pull/32) · [MCP declaration grouping](https://github.com/tokensave-dev/tokensave-mcp/pull/30)

## Try it on your code

Install the prerelease and ask your agent to run `tokensave_callees` for one of your types. If your Rust index predates the new declaration links, run `tokensave sync -f` in that project to populate them. Rust `impl` blocks that refer to their type through a glob import or type alias remain outside this linking support. [RC5 downloads](https://github.com/tokensave-dev/tokensave-cli/releases/tag/v8.0.0-rc.5) · [Prerelease installation](https://github.com/tokensave-dev/tokensave-cli/blob/v8.0.0-rc.5/docs/guide/INSTALLATION.md#release-candidates) · [Index refresh and limitations](https://github.com/tokensave-dev/tokensave-cli/blob/v8.0.0-rc.5/docs/guide/MCP-TOOLS.md#call-graph--impact)
