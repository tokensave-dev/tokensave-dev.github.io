---
title: "How well does TokenSave understand your language?"
description: "We checked TokenSave against the source code of 16 large repositories in eight languages. It finds almost every symbol we tested, but on difficult code it still gets many call links wrong."
date: 2026-12-24
draft: true
tags: [benchmarks, languages, code-graph]
---

TokenSave builds a graph of your code: which functions and types exist, and which one calls which. An agent can only trust that graph if its links are right. So we chose difficult places in 16 large open source repositories, worked out the right answers from the source code, and compared them with what TokenSave says.

In short: **TokenSave found 59 of 65 symbols, but only 101 of 168 checks of links between them were right.** We chose the hard cases on purpose, so this is not an error rate for normal code. It is a map of what we have to repair.

These results cover Rust, TypeScript, Python, Go, C, C++, JavaScript and C#, with the pre-release TokenSave 8.0.0-rc.8. More languages are being measured in [issue #8](https://github.com/tokensave-dev/tokensave-benchmarks/issues/8).

## What we asked

Each language has two pinned repositories. For very large ones, such as Linux and LLVM, we use some of the directories.

There are three kinds of checks:

- **Symbols.** Is this function or type in the index, at the right place?
- **Links.** Does this call lead to the right function? We also check links that must *not* exist. For example, `append` on a Python list must not lead to a method in the repository that happens to be called `append`.
- **Questions.** An agent asks TokenSave "where is this defined?" or "who calls this?" through its MCP server. We ask `git grep` for the same thing.

The expected answers come from the source and not from TokenSave's output. For the Git repository, the Clang compiler confirmed them.

## The results

<div class="table-scroll" role="region" aria-label="Correct answers for each language" tabindex="0">

| Language | Repositories | Symbols | Links | Questions, TokenSave | Questions, `git grep` |
| --- | --- | ---: | ---: | ---: | ---: |
| C | Git, Linux | 7 of 8 | 11 of 16 | 4 of 5 | 5 of 5 |
| Go | Kubernetes, Prometheus | 4 of 5 | 13 of 18 | 5 of 6 | 6 of 6 |
| JavaScript | webpack, Node.js | 6 of 7 | 15 of 20 | 4 of 4 | 4 of 4 |
| Rust | Tokio, Rust standard library | 8 of 11 | 20 of 29 | 5 of 7 | 7 of 7 |
| TypeScript | TypeScript, VS Code | 9 of 9 | 11 of 18 | 6 of 6 | 6 of 6 |
| C# | ASP.NET Core, Roslyn | 9 of 9 | 12 of 22 | 4 of 5 | 5 of 5 |
| C++ | OpenCV, LLVM | 8 of 8 | 11 of 26 | 3 of 4 | 4 of 4 |
| Python | Django, NumPy | 8 of 8 | 8 of 19 | 4 of 6 | 6 of 6 |
| **All** | **16** | **59 of 65** | **101 of 168** | **35 of 43** | **43 of 43** |

</div>

**Please do not read this as a ranking of languages.** Each language has its own questions, and some sets are harder than others. A single gap can also cause several misses. In Go, one missing symbol explains three of the six wrong answers in the first two columns.

### Links that are missing, and links that are wrong

These are different problems for an agent. If a link is missing, it may overlook a caller. If a link is wrong, it reads code that has nothing to do with the question. If the target is not in the index at all, we cannot check a link that must not exist, so we count it as wrong. This happened twice.

| | Right |
| --- | ---: |
| Links that must exist | 58 of 104 |
| Links that must not exist | 43 of 64 |

## Why `git grep` has a perfect score

`git grep` answered all 43 questions, and its answer was always smaller. It was also given a big advantage: **we told it the exact file and the exact pattern to look for.** It is the reference that shows that the answer is there to be found. It does not show how an agent would do with search alone, because an agent first has to work out where to look and what to search for.

For the 35 questions that TokenSave answered correctly, it was faster than `git grep` in 15 and slower in 20.

So what is a code graph good for? That depends on how much searching it saves. We measured this separately, with real agents: [in caller searches, TokenSave cut the estimated cost by 33% to 72%, and in other tasks we found no saving](/blog/real-world-agent-benchmarks/).

## What works and what does not

### C

In the Git repository, every check was right, including static functions with the same name in several files. Linux is harder:

- Part of a file can be missing. The index of `mm/madvise.c` ends at line 361 of about 2,270, without a warning.
- A macro in front of an unusual return type can hide the name of a function.
- Some calls stop at the declaration in the header and do not reach the definition.

### Go

Package aliases, functions with the same name in different packages, embedded interfaces and build variants were right. **Methods declared in an interface are missing,** so a call through an interface has no correct target. Types are not linked to the interfaces that they implement. Some calls into the standard library, such as `errors.Is`, lead to a function in the repository.

### JavaScript

ES module imports, dynamic imports, local functions and JSX components were right. Calls to functions from `require(...)` are often not linked: only one of five was. **`extends` is never recorded,** so there is no class hierarchy at all.

### Rust

All generic functions and binaries that we asked for were found. What fails is code **inside macros**. `tokio::spawn` is written inside `cfg_rt! { ... }` and is not in the index, so no call can lead to it. Methods of standard types can also lead to unrelated types with a method of the same name.

### TypeScript

All symbols and questions were right, and so were relative imports, re-exports, inheritance and TSX. Imports that go through `exports` in a `package.json` are not followed. Methods of built-in types, such as `set` on a `Map`, can lead to a class in the repository.

### C#

Partial types, local functions, base classes and interfaces were right. **An extension method called on an object is not linked.** Called as a static method, it is. Overloads are mixed up: a call to another overload looks like a call to itself. One question failed because the answer was too large, and the server left out every match.

### C++

Base classes, static functions and all variants were right. **Definitions outside a class lose the class name.** In OpenCV, all 12 functions called `makeExpr` have the same name in the index, so calls lead to the wrong one or nowhere. Overloads are mixed up, and function templates are not linked.

### Python

Calls through a module, calls on `self`, functions passed as arguments and all symbols were right. **Import aliases are the main gap.** After `from x import a as b`, a call to `b()` is often not linked to `a`, and neither is a base class that was imported under another name.

## The pattern behind the errors

Across the languages, we keep seeing the same four situations:

1. **A name was changed on the way:** aliases, re-exports, `package.json` exports.
2. **Only the name was compared.** `append`, `set`, `get` and `select` exist everywhere. Without the type of the object, a link by name alone is a guess.
3. **The code is not where the parser expects it,** for example inside a macro.
4. **Several functions share one name,** as with overloads or methods defined outside their class.

The second one matters most for you, because it creates links that look right and are not.

## What this means for you

- **Use TokenSave to find your way, and read the line before you change it.** This is especially true for short, common method names.
- **An empty list of callers is not proof that nobody calls a function.** Search for the name too, in particular with import aliases, macros, interfaces and extension methods.
- **Look for the mark `unresolved`.** For some calls without a link, `tokensave_callers` still shows the place in the code and tells the agent to check it. In several of the cases above, this found the caller that the graph had missed.

## What happens next

We reported the problems that we could show in a few lines of code: [Rust](https://github.com/tokensave-dev/tokensave-core/issues/130), [Python](https://github.com/tokensave-dev/tokensave-core/issues/131), [Go](https://github.com/tokensave-dev/tokensave-core/issues/132), [C++](https://github.com/tokensave-dev/tokensave-core/issues/133), [C](https://github.com/tokensave-dev/tokensave-core/issues/134) and [JavaScript](https://github.com/tokensave-dev/tokensave-core/issues/135). They are all still open. The answers of rc.8 are stored as a baseline, and for the smaller code collections, our automatic tests fail if a case that is right today becomes wrong.

After a fix, we run the same questions again and publish the difference.

## Limits

- **The questions are few and hard on purpose:** 168 links in 16 repositories. They show which kinds of code cause trouble, not how often it happens in your project.
- **We wrote the questions ourselves.** Except for the Git repository, no compiler confirmed the answers. In C#, we corrected two expectations that were too strict and [published the first run as well](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/csharp/results/2026-12-23).
- **Large repositories are partly covered.** The page of each language lists the directories.
- **Times come from one laptop** (Intel Core i5-8350U, Linux). Other programs were running during the Rust and TypeScript runs.
- **Java and ABAP** were measured earlier with other versions, so they are not in the table.

## Look at the questions yourself

Every question, answer and miss is public: [C](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/c), [C++](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/cpp), [C#](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/csharp), [Go](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/go), [JavaScript](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/javascript), [Python](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/python), [Rust](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/rust) and [TypeScript](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/typescript). Each page has the command to repeat the run. It uses no model and costs nothing.

If TokenSave gets a call wrong in your code, a few lines that show it are the most useful report you can send. [Open an issue](https://github.com/tokensave-dev/tokensave-core/issues) with the code, the link you expected and the one you got.
