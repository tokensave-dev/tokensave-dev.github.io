---
title: "TokenSave Is Going MCP-First: A Developer's Integration Guide"
description: "Learn why TokenSave is adopting MCP as its primary integration interface and how to migrate existing tools to it."
date: 2026-12-23
author: "Andrea Tontini"
tags: [MCP, Architecture, Integrations, Rust, Developer Tools]
---


As TokenSave evolves into a broader code intelligence ecosystem, we are establishing a new architectural principle: **MCP first.** From now on, external tools integrating with TokenSave should use the Model Context Protocol (MCP) rather than invoking individual CLI commands.

This applies to AI agents, IDE extensions, plugins, automation frameworks, benchmarking systems and third-party developer tools. The CLI is not going away: it remains the interface for human operators and can host the MCP server.

## Why MCP?

A CLI is a useful human interface, but coupling applications to command-line arguments, process exit codes and terminal output makes integrations harder to maintain. MCP provides a standardized integration boundary with discoverable capabilities, machine-readable input schemas, structured results and protocol-level error handling. A persistent session can also avoid repeated process startup overhead. Performance improvements depend on the workload and should be measured rather than assumed.

## Architecture

```text
AI agents / IDE extensions / External applications
                         |
                     MCP client
                         |
                  TokenSave MCP server
                         |
                    TokenSave Core
                         |
                     Code index
```

The CLI handles interactive workflows and server hosting. MCP exposes programmatic capabilities. Core implements shared code intelligence functionality. External integrations should not depend directly on internal database schemas or parse human-readable terminal output.

## Getting started

Install a compatible TokenSave release from the [release page](https://github.com/tokensave-dev/tokensave-cli/releases). Ensure the executable is on your PATH.

Start the MCP server using the server-hosting command:

```bash
tokensave serve
```

For stdio integrations, the MCP client normally launches this process itself. Configure the working directory to point to the repository you intend to analyze. Check the installed version's `tokensave serve --help` for supported project-selection options.

A common MCP client configuration looks like this (the configuration format varies by client):

```json
{
  "mcpServers": {
    "tokensave": {
      "command": "tokensave",
      "args": ["serve"]
    }
  }
}
```

Launching the executable in server mode is not the CLI dependency we are discouraging. The distinction is between hosting a persistent protocol endpoint and invoking a separate CLI command for each operation.

## MCP session lifecycle

An integration should initialize its connection, discover tools, invoke capabilities using their advertised schemas and close the connection when finished.

```text
Client                         Server
  |-------- initialize --------->|
  |<------- capabilities --------|
  |--- notifications/initialized>|
  |-------- tools/list --------->|
  |<------- tool schemas --------|
  |-------- tools/call --------->|
  |<------- tool result ---------|
```

Use an official MCP SDK where possible. Reuse the session for multiple operations. Refresh the tool registry when the server advertises tool-list changes.

## Python integration

Install the MCP SDK in your Python environment:

```bash
python -m pip install mcp
```

The following example connects to TokenSave, prints its tool schemas and optionally invokes a tool with JSON arguments supplied by the caller. This avoids assuming that tool names or arguments are identical across releases.

```python
import asyncio
import json
import sys
from pathlib import Path

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client


async def main():
    if len(sys.argv) not in (2, 4):
        raise SystemExit(
            "Usage: python example.py REPO [TOOL JSON_ARGUMENTS]"
        )

    server = StdioServerParameters(
        command="tokensave",
        args=["serve"],
        cwd=str(Path(sys.argv[1]).resolve()),
    )

    async with stdio_client(server) as (reader, writer):
        async with ClientSession(reader, writer) as session:
            await session.initialize()
            response = await session.list_tools()

            for tool in response.tools:
                print(tool.model_dump_json(indent=2))

            if len(sys.argv) == 4:
                name = sys.argv[2]
                arguments = json.loads(sys.argv[3])
                if name not in {tool.name for tool in response.tools}:
                    raise ValueError(f"Tool not advertised: {name}")
                result = await session.call_tool(name, arguments=arguments)
                if result.isError:
                    raise RuntimeError(str(result.content))
                print(result.model_dump_json(indent=2))


if __name__ == "__main__":
    asyncio.run(main())
```

Run discovery first:

```bash
python example.py /path/to/repository
```

Then use a tool and arguments matching the discovered schema. For example, if the installed server advertises `tokensave_search` with a `query` argument:

```bash
python example.py /path/to/repository tokensave_search '{"query":"authenticate"}'
```

For long-running applications, retain the session instead of restarting this example for every query.

## TypeScript integration

Install the official TypeScript MCP SDK (the imports below follow its v1 API):

```bash
npm install @modelcontextprotocol/sdk@1
```

```typescript
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { resolve } from "node:path";

const [repo, name, rawArgs] = process.argv.slice(2);
if (!repo || (name && !rawArgs)) {
    throw new Error("Usage: example REPO [TOOL JSON_ARGUMENTS]");
}

const transport = new StdioClientTransport({
    command: "tokensave",
    args: ["serve"],
    cwd: resolve(repo),
});

const client = new Client({
    name: "tokensave-integration-example",
    version: "1.0.0",
});

try {
    await client.connect(transport);
    const { tools } = await client.listTools();
    console.log(JSON.stringify(tools, null, 2));

    if (name) {
        if (!tools.some(tool => tool.name === name)) {
            throw new Error(`Tool not advertised: ${name}`);
        }
        const result = await client.callTool({
            name,
            arguments: JSON.parse(rawArgs),
        });
        if (result.isError) {
            throw new Error(JSON.stringify(result.content));
        }
        console.log(JSON.stringify(result, null, 2));
    }
} finally {
    await client.close();
}
```

Compile or run this example using your project's TypeScript tooling. The same pattern works for IDE extensions, desktop applications and agent frameworks.

## Native Rust integrations

Rust developers can use an MCP client SDK such as [rmcp](https://github.com/modelcontextprotocol/rust-sdk) to connect to the TokenSave server. Native applications that need to embed the server itself should consult the [tokensave-mcp repository](https://github.com/tokensave-dev/tokensave-mcp) for its supported hosting API and compatible crate versions.

Embedding the server is different from consuming its tools as a client. Prefer the protocol boundary for ordinary external integrations. Pin compatible crate versions and avoid relying on private implementation details.

## Project lifecycle and tool discovery

The MCP interface is intended to cover project initialization, synchronization, status inspection and code intelligence. Discover the capabilities exposed by your installed server using `tools/list`. Inspect each tool's input schema before invoking it.

A typical integration should:

1. Connect and initialize the MCP session.
2. Discover project lifecycle and status capabilities.
3. Initialize the index if needed.
4. Synchronize it when required.
5. Query the graph for symbols, context, callers, callees or change impact.
6. Close the session when the application is finished.

Some TokenSave versions expose additional capabilities through selective discovery, including `tokensave_more`. If advertised, inspect its schema and request the relevant capability group. Refresh the tool list after discovery. Do not assume that every capability is exposed by default.

For multi-repository applications, use the project-selection mechanisms supported by the installed version. Where a tool advertises `graph_root`, use the appropriate repository path according to its schema. Do not assume every tool supports cross-project operations or that cross-project access permits writes.

## Migrating an existing integration

Before, an application might spawn a subprocess for each search and parse its output:

```python
result = subprocess.run(cli_arguments, capture_output=True, text=True)
```

After migration, the application calls the advertised MCP capability through an existing session:

```python
result = await session.call_tool(tool_name, arguments=arguments)
if result.isError:
    raise RuntimeError(str(result.content))
```

Replace subprocess wrappers with a reusable MCP client adapter. Replace terminal parsing with protocol results. Keep application-specific transformations in the adapter, not in TokenSave's internal storage layer.

## Production integration checklist

- Reuse sessions and implement graceful shutdown.
- Discover capabilities and validate arguments against advertised schemas.
- Handle transport failures, protocol errors and tool execution errors separately.
- Implement timeouts, cancellation and controlled reconnection.
- Do not blindly retry operations that modify files or project state.
- Keep stdio protocol traffic separate from diagnostic logs.
- Restrict filesystem access and explicitly authorize write operations.
- Pin compatible TokenSave and SDK versions and test upgrades.
- Avoid accessing internal databases directly.
- Benchmark the integration against representative workloads.
- Request missing MCP capabilities upstream instead of introducing new CLI workarounds.

## Is the CLI being deprecated?

No. The CLI remains essential for interactive terminal workflows, installation, administration and server hosting. Existing integrations are not immediately disabled by this announcement. However, new external integrations should use MCP, and existing integrations should migrate progressively.

If a capability is missing from MCP, open an issue or contribute its implementation upstream. This helps us build a consistent integration interface for the entire ecosystem.

**Use the CLI as a developer. Use MCP as an integrator.**

## Resources

- [TokenSave website](https://tokensave.dev)
- [TokenSave CLI](https://github.com/tokensave-dev/tokensave-cli)
- [TokenSave MCP](https://github.com/tokensave-dev/tokensave-mcp)
- [TokenSave Core](https://github.com/tokensave-dev/tokensave-core)
- [Model Context Protocol](https://modelcontextprotocol.io)
- [Python MCP SDK](https://github.com/modelcontextprotocol/python-sdk)
- [TypeScript MCP SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [Rust MCP SDK](https://github.com/modelcontextprotocol/rust-sdk)
