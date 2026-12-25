---
title: "The bugs our benchmarks found in TokenSave"
description: "Benchmarks are supposed to measure speed. Ours also found wrong call links, missing files and empty answers. Here are the bugs, how small examples made them clear, and what is fixed."
date: 2026-12-28
tags: [benchmarks, bugs, quality]
---

We built our benchmarks to find out whether TokenSave saves time and money. Some of their most useful results are bugs: calls linked to the wrong function, source files missing from the index, and an answer that came back empty although TokenSave knew it.

This post lists what we found while testing the pre-release TokenSave 8.0.0-rc.8 and the versions before it, how we got from a strange number to a report that can be fixed, and what you can do until then. The statuses below distinguish the original findings from subsequent issue closures. A closed report does not by itself establish availability in a released build.

The historical live-agent figures below are descriptive, not confirmatory: an isolation audit identified possible evaluation leakage, without evidence of actual exploitation. See the [benchmark isolation retrospective](/blog/benchmark-isolation-lessons/).

## A fast wrong answer is worse than a slow one

A benchmark that only measures time would have found none of these bugs. Skipping a file makes indexing faster, and an empty answer is small and quick. If we had looked only at speed, some of these bugs would have looked like improvements.

So our benchmarks check every answer before its time counts. A failed call or a wrong answer is never a timing sample. For large repositories, we first read the source, write down the right answer, and only then ask TokenSave.

## A call that led to a test

**Status: fixed in 8.0.0-rc.8** ([pull request](https://github.com/tokensave-dev/tokensave-core/pull/113))

The first bug came from a benchmark with real agents. The task was to find all seven callers of a function in the Helix editor. Of 20 answers that used TokenSave, three were incomplete.

Before that, while preparing the task, we had noticed something odd in the graph. The file `path.rs` has a function `expand_tilde`, and a test with the same name further down:

```rust
pub fn expand_tilde(path: &Path) -> PathBuf { /* line 42 */ }

pub fn expand(path: &Path) -> PathBuf {
    expand_tilde(path) // line 296
}

mod tests {
    #[test]
    fn expand_tilde() { /* line 316 */ }
}
```

TokenSave linked the call to the test. If several functions have the same name, it gives points to each candidate, and being close to the call gives extra points. The test is 20 lines away and the real function 254, so the test won. But Rust does not work that way: code outside the test module cannot reach that function by its plain name.

Now TokenSave follows this rule. For the first three incomplete answers, we can only say that this bug is a likely cause. A later run shows it more clearly: with the previous release, 12 of 20 answers were correct, and six of the eight wrong ones missed exactly this caller. With the fix, 20 of 20 were correct. The [post about agent benchmarks](/blog/real-world-agent-benchmarks/) has the whole comparison, including the runs without TokenSave.

## Links to the wrong place

### A standard function that leads to another project

**Status: report closed; release verification pending** ([report](https://github.com/tokensave-dev/tokensave-core/issues/136))

```rust
// crate a, without any dependency
pub fn list() -> Vec<u8> {
    Vec::with_capacity(4)
}
```

```rust
// crate b
impl Recorder {
    pub fn with_capacity(_n: usize) -> Self { Recorder }
}
```

TokenSave links `Vec::with_capacity` to `Recorder::with_capacity` in crate `b`, although `a` does not know `b`. We saw this when we indexed five of our own projects together. Of 9,415 links between two projects, 1,087 went to a project that the first one does not depend on. We read 14 random ones in the source, and all were wrong.

**Until it is fixed:** if you keep several independent projects in one folder, give each its own index. Then a link to another project cannot appear.

### Overloads and class names in C++

**Status: open** ([report](https://github.com/tokensave-dev/tokensave-core/issues/133))

```cpp
void OpA::makeExpr(int a) {}
void OpB::makeExpr(int a) {}
```

Both functions are stored as `makeExpr`, without their class. A call to one of them then stops at the header, or leads to the wrong one. Some functions whose name is written with namespace and class, such as `compare_insensitive` of `llvm::StringRef`, lose their name completely and cannot be found.

## Links that are missing

### Python: another name for the same function

**Status: open** ([report](https://github.com/tokensave-dev/tokensave-core/issues/131))

```python
from pkg.base import import_string as import_dotted_path

def get_namespace():
    return import_dotted_path("a.b")
```

TokenSave knows that the import refers to `import_string`, but not that the call does. So `get_namespace` is not in the list of callers. In Django, that is a real function. Base classes with an alias have the same problem.

### Rust: code inside a macro

**Status: open** ([report](https://github.com/tokensave-dev/tokensave-core/issues/130))

```rust
cfg_rt! {
    pub fn spawn_task() {}
}
```

`spawn_task` is not in the index. This pattern is common in Tokio, and it is the reason why `tokio::spawn`, one of the best known functions in Rust, is missing.

### Go: methods of an interface

**Status: open** ([report](https://github.com/tokensave-dev/tokensave-core/issues/132))

```go
type Querier interface {
	Select(name string) int
}

func Run(q Querier) int { return q.Select("up") }
```

The interface is in the index, but its method `Select` is not. If exactly one type has a method with that name, the call is linked to that type, although `q` can be any `Querier`.

### JavaScript: no inheritance

**Status: open** ([report](https://github.com/tokensave-dev/tokensave-core/issues/135))

```js
class Local {}
export class FromSameFile extends Local {}
```

`extends` is never recorded in JavaScript, not even inside one file. The same code in TypeScript works.

## Files and answers that disappear

These are the most dangerous ones, because nothing tells you that something is missing.

### Half a file

**Status: report closed; release verification pending** ([report](https://github.com/tokensave-dev/tokensave-core/issues/134))

The index of `mm/madvise.c` in Linux ends at line 361 of about 2,270. TokenSave reports no error and counts the file as indexed. A check that only counts files would say that everything is fine.

### Source files in a folder called `build`

**Status: report closed; release verification pending** ([report](https://github.com/tokensave-dev/tokensave-core/issues/137))

A `build` folder usually holds generated files, so TokenSave skips it, unless Git tracks what is inside. For a project that is a Git submodule of the indexed one, this exception does not work. In our own workspace, three real source files were missing.

**Until it is fixed:** index the submodule on its own.

### An empty answer that should be a long one

**Status: report closed; release verification pending** ([report](https://github.com/tokensave-dev/tokensave-mcp/issues/92))

The MCP server limits the size of its answers. If the first match alone is too large, it drops every match and returns an empty list. In Roslyn, a search for the callers of `IsValid` with high limits returned only `"omitted": 15`. The callers were in the index.

**Until it is fixed:** if you see `omitted` next to an empty list, ask again with a lower `limit`, or name the class too.

## Smaller problems that cost an agent a step

- **A search in several projects does not say where a result is from.** Many projects have a `src/lib.rs`, so the agent has to guess. [Open](https://github.com/tokensave-dev/tokensave-mcp/issues/91)
- **`tokensave_read` rejects the parameter names of Claude Code's own reading tool.** Agents seem to guess those names, get an error, and try again. In our agent benchmarks, every failed TokenSave call of the main runs was a call to this tool. [Open](https://github.com/tokensave-dev/tokensave-mcp/issues/84)
- **The first answer can end with a long pause.** After it, the Claude Code plugin counts the tokens of all stored sessions. With a long history, this can take many seconds, once. [Open](https://github.com/tokensave-dev/tokensave-cli/issues/1528)

## From a strange number to a report

Most of these bugs first appeared somewhere in a repository with thousands of files. A report such as "a link in Django is missing" is hard to work with. So we follow the same steps each time:

1. **Read the source** and decide who is wrong. Sometimes it is us. In C#, two of our expectations were too strict, and we corrected them and published both runs.
2. **Rebuild the problem in a few lines.** If the small example works, we have not understood the cause yet. Some problems in C# are still at this point, so we have not reported them.
3. **Describe what happens, what should happen and who is affected.** If we have not looked for the cause in the code, the report says so.
4. **Keep the case.** The wrong answers are stored as a baseline. For the smaller code collections, our automatic tests accept the known ones and fail on a new one.
5. **Measure again after the fix,** on the same code.

## What you can do today

- **Read the line before you change it,** especially with names such as `get`, `set` or `append`, which exist everywhere.
- **Do not take an empty result as proof.** Search for the name as text as well.
- **Send us your example.** Ten lines that show a wrong link help more than the name of a large repository. Reports about the graph belong in [tokensave-core](https://github.com/tokensave-dev/tokensave-core/issues), and those about answers of the server in [tokensave-mcp](https://github.com/tokensave-dev/tokensave-mcp/issues).

## Sources

- [Agent benchmarks](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/agent-pilot): the Helix task, all trials and the comparison of rc.8 and rc.7
- [Several projects in one folder](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/workspace)
- Languages: [C](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/c), [C++](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/cpp), [C#](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/csharp), [Go](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/go), [JavaScript](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/javascript), [Python](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/python) and [Rust](https://github.com/tokensave-dev/tokensave-benchmarks/tree/bd57aeedb7f615d9e409d0004299178befb255cd/benchmarks/rust)
