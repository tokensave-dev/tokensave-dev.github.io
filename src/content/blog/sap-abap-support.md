---
title: "SAP ABAP support arrives in TokenSave 8.0 release candidates"
description: "Explore classic ABAP source code with TokenSave's first ABAP extractor, available in the full build of 8.0.0-rc.3 and later candidates."
date: 2026-12-09
tags: [languages, abap]
---

SAP developers can now use TokenSave's code graph to navigate classic ABAP repositories exported by abapGit. The first implementation shipped in [8.0.0-rc.3](https://github.com/tokensave-dev/tokensave-cli/releases/tag/v8.0.0-rc.3) on 6 December 2026 and is included in rc.4. This is a prerelease feature, not part of stable 7.19.1.

## What TokenSave understands

The `lang-abap` feature, enabled in the full build, extracts symbols from `.abap` files: reports, classes and superclass relationships, class attributes, method implementations, interfaces, function modules, FORM routines and INCLUDE statements. It also records calls made through `CALL FUNCTION`, static and instance method calls and `PERFORM`. ABAP names are normalized to lower case for case-insensitive resolution.

This gives agents a structured starting point when tracing a function module across files or exploring class dependencies instead of reading entire source files.

## Try it

With Rust and Cargo installed, use the full release-candidate build:

```sh
cargo install tokensave --version 8.0.0-rc.4
cd /path/to/abapgit-checkout
tokensave init
```

Existing release-candidate indexes can pick up ABAP files on the next sync. See the [documentation](https://docs.tokensave.dev/) for agent integration instructions.

## Current limitations

This is initial plain ABAP support, not a complete ABAP parser. RAP behavior definitions and CDS views are not supported. Class INTERFACES declarations, CALL METHOD statements, string templates and some chained declarations are not yet extracted. Local variables are not indexed.

Thanks to [Andrea Borgia](https://github.com/AndreaBorgia-Abo) for proposing the feature. Follow the [original request](https://github.com/tokensave-dev/tokensave-cli/issues/1355), [core implementation](https://github.com/tokensave-dev/tokensave-core/pull/20) and [CLI integration](https://github.com/tokensave-dev/tokensave-cli/pull/1369) for technical details.
