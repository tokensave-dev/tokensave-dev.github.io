---
title: "How well does TokenSave understand your language?"
description: "We checked TokenSave against the source code of 32 repositories in 16 languages. It finds almost every symbol we tested, but on difficult code it still gets many call links wrong."
date: 2027-01-04
tags: [benchmarks, languages, code-graph]
---

TokenSave builds a graph of your code: which functions and types exist, and which one calls which. An agent can only trust that graph if its links are right. So we chose difficult places in 32 open source repositories, worked out the right answers from the source code, and compared them with what TokenSave says.

In short: **TokenSave found 135 of 146 symbols, but only 177 of 316 meaningful checks of the links between them were right.** (With 36 checks that prove nothing at the moment, it is 213 of 352. More on that below.) We chose the hard cases on purpose, so this is not an error rate for normal code. It is a map of what we have to repair.

These results cover Bash, C, C++, C#, Dart, Go, JavaScript, Kotlin, Lua, PHP, Python, Ruby, Rust, Scala, Swift and TypeScript, with the pre-release TokenSave 8.0.0-rc.8. More languages are being measured in [issue #8](https://github.com/tokensave-dev/tokensave-benchmarks/issues/8).

## What we asked

Each language has two pinned repositories. For very large ones, such as Linux and LLVM, we use some of the directories.

There are three kinds of checks:

- **Symbols.** Is this function or type in the index, at the right place?
- **Links.** Does this call lead to the right function? We also check links that must *not* exist. For example, `append` on a Python list must not lead to a method in the repository that happens to be called `append`.
- **Questions.** An agent asks TokenSave "where is this defined?" or "who calls this?" through its MCP server. We ask `git grep` for the same thing.

The expected answers come from the source and not from TokenSave's output. For the Git repository, the Clang compiler confirmed them.

## The results

<div class="table-scroll" role="region" aria-label="Correct answers for each language" tabindex="0">

| Language | Repositories | Symbols | Links, all checks | Links, meaningful checks | Questions, TokenSave | Questions, `git grep` |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Bash | Kubernetes, Homebrew | 8 of 9 | 21 of 21 | 21 of 21 | 6 of 6 | 6 of 6 |
| C | Git, Linux | 7 of 8 | 11 of 16 | 11 of 16 | 4 of 5 | 5 of 5 |
| C# | ASP.NET Core, Roslyn | 9 of 9 | 12 of 22 | 10 of 20 | 4 of 5 | 5 of 5 |
| C++ | OpenCV, LLVM | 8 of 8 | 11 of 26 | 9 of 24 | 3 of 4 | 4 of 4 |
| Dart | Flutter, Dart SDK | 9 of 10 | 12 of 22 | 9 of 19 | 5 of 6 | 6 of 6 |
| Go | Kubernetes, Prometheus | 4 of 5 | 13 of 18 | 12 of 17 | 5 of 6 | 6 of 6 |
| JavaScript | webpack, Node.js | 6 of 7 | 15 of 20 | 14 of 19 | 4 of 4 | 4 of 4 |
| Kotlin | kotlinx.coroutines, Kotlin | 10 of 10 | 12 of 25 | 7 of 20 | 6 of 6 | 6 of 6 |
| Lua | Kong, Neovim | 9 of 11 | 12 of 21 | 7 of 16 | 4 of 6 | 6 of 6 |
| PHP | Laravel, Symfony | 10 of 10 | 9 of 24 | 5 of 20 | 2 of 6 | 6 of 6 |
| Python | Django, NumPy | 8 of 8 | 8 of 19 | 5 of 16 | 4 of 6 | 6 of 6 |
| Ruby | Rails, Discourse | 10 of 10 | 21 of 24 | 19 of 22 | 5 of 6 | 6 of 6 |
| Rust | Tokio, Rust standard library | 8 of 11 | 20 of 29 | 18 of 27 | 5 of 7 | 7 of 7 |
| Scala | Spark, Scala 3 | 10 of 11 | 9 of 23 | 6 of 20 | 5 of 6 | 6 of 6 |
| Swift | SwiftNIO, Swift Package Manager | 10 of 10 | 16 of 24 | 14 of 22 | 5 of 6 | 6 of 6 |
| TypeScript | TypeScript, VS Code | 9 of 9 | 11 of 18 | 10 of 17 | 6 of 6 | 6 of 6 |
| **All** | **32** | **135 of 146** | **213 of 352** | **177 of 316** | **73 of 91** | **91 of 91** |

</div>

**Please do not read this as a ranking of languages.** Each language has its own questions, and some sets are harder than others. A single gap can also cause several misses. In PHP, one cause explains 12 of the 15 missing links.

### Links that are missing, and links that are wrong

These are different problems for an agent. If a link is missing, it may overlook a caller. If a link is wrong, it reads code that has nothing to do with the question. If the target is not in the index at all, we cannot check a link that must not exist, so we count it as wrong. This happened four times.

| | Right |
| --- | ---: |
| Links that must exist | 121 of 230 |
| Links that must not exist | 92 of 122 |
| Links that must not exist, only meaningful checks | 56 of 86 |

### A check that cannot fail proves nothing

Suppose we check that a call does *not* lead to the wrong function. If TokenSave finds no link for that call at all, the check passes, but only because of another gap. PHP shows it best: method calls are never linked, so no method call can lead to the wrong place.

**36 of the 92 right answers in the second row are of this kind.** They become meaningful once the gap is repaired. Until then, we show the numbers with and without them, and we think that the lower ones are fairer.

## Why `git grep` has a perfect score

`git grep` answered all 91 questions, and its answer was almost always smaller. It was also given a big advantage: **we told it the exact file and the exact pattern to look for.** It is the reference that shows that the answer is there to be found. It does not show how an agent would do with search alone, because an agent first has to work out where to look and what to search for.

For the 73 questions that TokenSave answered correctly, it was faster than `git grep` in 26, and its answer was smaller in one.

The end-to-end benefit of a code graph depends on the searching it saves. Historical live-agent cost comparisons are awaiting revalidation after an isolation audit; see the [benchmark isolation retrospective](/blog/benchmark-isolation-lessons/). The deterministic checks here are a separate evaluation, not evidence of agent cost savings.

## What works and what does not

In alphabetical order:

### Bash

All 21 links were right, including functions that hide a command such as `git`, and scripts with functions of the same name. **A function defined inside another function is not in the index.** In a small example, the same happened inside an `if` block.

### C

In the Git repository, every check was right, including static functions with the same name in several files. Linux is harder:

- Part of a file can be missing. The index of `mm/madvise.c` ends at line 361 of about 2,270, without a warning.
- A macro in front of an unusual return type can hide the name of a function.
- Some calls stop at the declaration in the header and do not reach the definition.

### C#

Partial types, local functions, base classes and interfaces were right. **An extension method called on an object is not linked.** Called as a static method, it is. Overloads are mixed up: a call to another overload looks like a call to itself. One question failed because the answer was too large, and the server left out every match.

### C++

Base classes, static functions and all variants were right. **Definitions outside a class lose the class name.** In OpenCV, all 12 functions called `makeExpr` have the same name in the index, so calls lead to the wrong one or nowhere. Overloads are mixed up, and function templates are not linked.

### Dart

Links between the `part` files of a library were right, also for private names, and so were base classes. **`with` and `implements` are not recorded,** so nobody can ask which classes use a mixin. Calls to named constructors, such as `EdgeInsets.fromLTRB(...)`, are not linked, and extension types are not in the index.

### Go

Package aliases, functions with the same name in different packages, embedded interfaces and build variants were right. **Methods declared in an interface are missing,** so a call through an interface has no correct target. Types are not linked to the interfaces that they implement. Some calls into the standard library, such as `errors.Is`, lead to a function in the repository.

### JavaScript

ES module imports, dynamic imports, local functions and JSX components were right. Calls to functions from `require(...)` are often not linked: only one of five was. **`extends` is never recorded,** so there is no class hierarchy at all.

### Kotlin

All symbols, superclasses and questions were right. **Import aliases are ignored.** After `import ...unsafeFlow as flow`, a call to `flow` leads to another function that is really called `flow`. Named arguments do not help to choose between overloads, and the type of the object is often not used.

### Lua

Calls to local functions were right. **A method call with a colon, such as `self:name()`, is never linked,** even if the name exists only once in the project. Functions inside a `do` block are not in the index. Some calls to functions of another module are not linked either, and we do not know the cause yet.

### PHP

Symbols, traits, parent classes in the same namespace and the call to a global function were right. **Method calls and static calls are never linked, and `implements` is not recorded.** TokenSave looks for names that the PHP grammar does not use, so this may be a small repair with a large effect. Calls to built-in functions can also lead to unrelated methods: in Symfony, 258 calls to `substr()` point to a private method with that name.

### Python

Calls through a module, calls on `self`, functions passed as arguments and all symbols were right. **Import aliases are the main gap.** After `from x import a as b`, a call to `b()` is often not linked to `a`, and neither is a base class that was imported under another name.

### Ruby

Mixins, replaced methods, blocks and reopened classes were right, and no link that we checked was wrong. What is missing are methods of a module with `extend self`, and some inherited methods. One question failed because the answer was cut: it listed 5 of the 37 callers of `Array.wrap`.

### Rust

All generic functions and binaries that we asked for were found. What fails is code **inside macros**. `tokio::spawn` is written inside `cfg_rt! { ... }` and is not in the index, so no call can lead to it. Methods of standard types can also lead to unrelated types with a method of the same name.

### Scala

Classes, companion objects, traits and extension methods are in the index. **A call that is the whole body of a method is not linked,** as in `def name = clean(file)`. With braces around the body, it is. That is how many short Scala methods are written. Calls without parentheses are not linked, overloads are mixed up, and a `given` is not in the index.

### Swift

Overloads with different labels, protocols in other modules and generic superclasses were mostly right. **Two valid statements make the parser lose code:** `for x in try ...` and a `catch let` with a `where`. In Swift Package Manager, the whole class `BuildOperation` is missing because of the first. Overloads that differ only in a type are mixed up.

### TypeScript

All symbols and questions were right, and so were relative imports, re-exports, inheritance and TSX. Imports that go through `exports` in a `package.json` are not followed. Methods of built-in types, such as `set` on a `Map`, can lead to a class in the repository.

## The pattern behind the errors

Across the languages, we keep seeing the same five situations:

1. **A name was changed on the way:** aliases, re-exports, `package.json` exports.
2. **Only the name was compared.** `append`, `set`, `get` and `select` exist everywhere. Without the type of the object, a link by name alone is a guess.
3. **The code does not have the form that the parser expects,** for example inside a macro, as the whole body of a Scala method, or in a `do` block in Lua.
4. **Several functions share one name,** as with overloads or methods defined outside their class.
5. **A whole kind of call or relation is not recorded,** such as method calls in PHP, `self:name()` in Lua or `extends` in JavaScript.

The second one matters most for you, because it creates links that look right and are not.

## What this means for you

- **Use TokenSave to find your way, and read the line before you change it.** This is especially true for short, common method names.
- **An empty list of callers is not proof that nobody calls a function.** Search for the name too, in particular with import aliases, macros, interfaces and extension methods.
- **Look for the mark `unresolved`.** For some calls without a link, `tokensave_callers` still shows the place in the code and tells the agent to check it. In several of the cases above, this found the caller that the graph had missed.

## What happens next

We reported the problems that we could show in a few lines of code: [Rust](https://github.com/tokensave-dev/tokensave-core/issues/130), [Python](https://github.com/tokensave-dev/tokensave-core/issues/131), [Go](https://github.com/tokensave-dev/tokensave-core/issues/132), [C++](https://github.com/tokensave-dev/tokensave-core/issues/133), [C](https://github.com/tokensave-dev/tokensave-core/issues/134) and [JavaScript](https://github.com/tokensave-dev/tokensave-core/issues/135). As of 25 December, the C report (#134) is closed; the other five remain open. Closure does not establish availability in a released build. The problems in the eight languages that we added last are described on their pages, but not reported yet. The answers of rc.8 are stored as a baseline, and for the smaller code collections, our automatic tests fail if a case that is right today becomes wrong.

After a fix, we run the same questions again and publish the difference.

## Limits

- **The questions are few and hard on purpose:** 352 checks of links in 32 repositories. They show which kinds of code cause trouble, not how often it happens in your project.
- **We wrote the questions ourselves.** Except for the Git repository, no compiler confirmed the answers. We made mistakes, too, and corrected them after a second look at the source. In C#, two expectations were too strict. In Swift, one expected target was wrong, and in Kotlin a check was missing. For these three, we published the first run as well, for example [the one for C#](https://github.com/tokensave-dev/tokensave-benchmarks/tree/a9533016e3800b288038ec16c85d099f5776cf92/benchmarks/csharp/results/2026-12-23).
- **Large repositories are partly covered.** The page of each language lists the directories.
- **Times come from one laptop** (Intel Core i5-8350U, Linux). Other programs were running during the Rust and TypeScript runs, and the times for Kotlin and Swift changed a lot between two runs. So please do not use the times to compare languages.
- **Java and ABAP** were measured earlier with other versions, so they are not in the table.

## Look at the questions yourself

Every question, answer and miss is public: [Bash](https://github.com/tokensave-dev/tokensave-benchmarks/tree/a9533016e3800b288038ec16c85d099f5776cf92/benchmarks/bash), [C](https://github.com/tokensave-dev/tokensave-benchmarks/tree/a9533016e3800b288038ec16c85d099f5776cf92/benchmarks/c), [C++](https://github.com/tokensave-dev/tokensave-benchmarks/tree/a9533016e3800b288038ec16c85d099f5776cf92/benchmarks/cpp), [C#](https://github.com/tokensave-dev/tokensave-benchmarks/tree/a9533016e3800b288038ec16c85d099f5776cf92/benchmarks/csharp), [Dart](https://github.com/tokensave-dev/tokensave-benchmarks/tree/a9533016e3800b288038ec16c85d099f5776cf92/benchmarks/dart), [Go](https://github.com/tokensave-dev/tokensave-benchmarks/tree/a9533016e3800b288038ec16c85d099f5776cf92/benchmarks/go), [JavaScript](https://github.com/tokensave-dev/tokensave-benchmarks/tree/a9533016e3800b288038ec16c85d099f5776cf92/benchmarks/javascript), [Kotlin](https://github.com/tokensave-dev/tokensave-benchmarks/tree/a9533016e3800b288038ec16c85d099f5776cf92/benchmarks/kotlin), [Lua](https://github.com/tokensave-dev/tokensave-benchmarks/tree/a9533016e3800b288038ec16c85d099f5776cf92/benchmarks/lua), [PHP](https://github.com/tokensave-dev/tokensave-benchmarks/tree/a9533016e3800b288038ec16c85d099f5776cf92/benchmarks/php), [Python](https://github.com/tokensave-dev/tokensave-benchmarks/tree/a9533016e3800b288038ec16c85d099f5776cf92/benchmarks/python), [Ruby](https://github.com/tokensave-dev/tokensave-benchmarks/tree/a9533016e3800b288038ec16c85d099f5776cf92/benchmarks/ruby), [Rust](https://github.com/tokensave-dev/tokensave-benchmarks/tree/a9533016e3800b288038ec16c85d099f5776cf92/benchmarks/rust), [Scala](https://github.com/tokensave-dev/tokensave-benchmarks/tree/a9533016e3800b288038ec16c85d099f5776cf92/benchmarks/scala), [Swift](https://github.com/tokensave-dev/tokensave-benchmarks/tree/a9533016e3800b288038ec16c85d099f5776cf92/benchmarks/swift) and [TypeScript](https://github.com/tokensave-dev/tokensave-benchmarks/tree/a9533016e3800b288038ec16c85d099f5776cf92/benchmarks/typescript). Each page has the command to repeat the run. It uses no model and costs nothing.

If TokenSave gets a call wrong in your code, a few lines that show it are the most useful report you can send. [Open an issue](https://github.com/tokensave-dev/tokensave-core/issues) with the code, the link you expected and the one you got.
