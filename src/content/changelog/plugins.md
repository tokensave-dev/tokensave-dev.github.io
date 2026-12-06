---
product: TokenSave plugins
date: 2026-12-06
sourceUrl: https://github.com/tokensave-dev/tokensave-plugins/blob/main/CHANGELOG.md
order: 2
---

No plugin has been released yet. The changes below are on the `main` branch of [tokensave-plugins](https://github.com/tokensave-dev/tokensave-plugins) and are previews.

### Added

- **Claude Code plugin (preview, `claude-code` 0.1.0).** A native Claude Code
  plugin that starts the TokenSave MCP server (`tokensave serve`) and registers
  the same search-guidance hooks as `tokensave install --agent claude`. Claude
  Code installs, enables, disables and removes it itself:
  `/plugin marketplace add tokensave-dev/tokensave-plugins`, then
  `/plugin install tokensave@tokensave`. Requires the `tokensave` CLI on `PATH`;
  tested with TokenSave 7.18.1 and 7.19.1 and Claude Code 2.1.337. Remove an
  existing `tokensave install` setup first (`tokensave uninstall --agent
  claude`). See the [plugin README](https://github.com/tokensave-dev/tokensave-plugins/blob/main/claude-code/README.md) for limitations.
  ([#9](https://github.com/tokensave-dev/tokensave-plugins/pull/9))
- **Native binary for the Claude Code plugin (preview, not distributed yet).**
  `claude-code/native` builds `tokensave-claude-code`, which links
  `tokensave-mcp` directly to serve MCP and run the hooks without calling the
  `tokensave` CLI. The plugin still calls the CLI until the binary has a
  distribution channel.
  ([#11](https://github.com/tokensave-dev/tokensave-plugins/pull/11))

### Changed

- The README describes the split between `tokensave-core` (engine) and
  `tokensave-cli` (command and MCP server), and lists release tags for every
  planned plugin.
  ([#7](https://github.com/tokensave-dev/tokensave-plugins/pull/7))
- Links point to the canonical CLI repository, `tokensave-dev/tokensave-cli`.
  ([#6](https://github.com/tokensave-dev/tokensave-plugins/pull/6))
