---
title: "What our real-world agent benchmarks are teaching us about TokenSave"
description: "Historical agent benchmark results, their limitations, and how we addressed potential evaluation leakage."
date: 2026-12-24
tags: [benchmarks, agents, performance, mcp]
---

Does a code graph make a coding agent cheaper? It depends on the task. When Claude Code had to find every caller of a function, TokenSave cut the estimated cost by 33% to 72%. When it had to add a feature, fix a bug or work out what a change would break, we found no saving, and one feature task cost 10% more.

This is a progress report, not a general promise. We publish the failed and unclear experiments next to the good ones, because we want to know where TokenSave helps, where it gets in the way and what we have to improve. The work is tracked in [issue #3](https://github.com/tokensave-dev/tokensave-benchmarks/issues/3) of our benchmark repository.

All results come from pre-release versions of TokenSave 8.0.0 ("rc" means release candidate): published ones, or our own build of rc.6 with one fix added. The latest stable release is still [v7.19.1](https://github.com/tokensave-dev/tokensave-cli/releases/tag/v7.19.1).

## Update — 25 December 2026: benchmark isolation

After publishing this report, we audited the benchmark runner and found that 46 of 52 historical record files came from runs where an isolation failure was possible. We reproduced the isolation weaknesses, but found no record showing that an agent actually exploited them. This is not a finding that 46 results are incorrect.

The numbers below are preserved as historical observations, not independently revalidated evidence of savings. In particular, access to other indexed projects through the graph root was specific to the TokenSave arms, so we cannot assume that the comparison was equally affected on both sides.

### What we found and changed

The runner did not fully separate agent sessions, their MCP servers and code submitted for grading from protected evaluation resources. Earlier runs could expose held-out tests; other weaknesses involved access outside the intended project, operator resources and shared grading state.

In [benchmark PR #112](https://github.com/tokensave-dev/tokensave-benchmarks/pull/112), we introduced Bubblewrap isolation for files, processes and IPC, additional Landlock restrictions, network isolation for graders and fresh grading copies. Strict runs check the isolation prerequisites before paid calls and fail closed when a required layer is unavailable. An explicit unsandboxed override is recorded in the manifest.

Negative controls and tests with the real TokenSave server passed, but at the time of this update no paid live-agent session had run under the new sandbox. Remaining reliability work is tracked in [#113](https://github.com/tokensave-dev/tokensave-benchmarks/issues/113).

### How we will revalidate the results

We plan to resolve the remaining sandbox issues, run a live-agent smoke test, repeat affected comparisons with pinned configurations and publish the new records alongside the originals. We will reassess cost and correctness claims rather than assume the original conclusions hold. The estimated maximum budget for repeating the affected main runs is $159.24; those reruns have not started.

See the [isolation audit](https://github.com/tokensave-dev/tokensave-benchmarks/blob/main/benchmarks/agent-pilot/ISOLATION.md) and [tracking issue #104](https://github.com/tokensave-dev/tokensave-benchmarks/issues/104).

## The results at a glance

Each row compares the same agent, task and code with and without TokenSave. "With" means the TokenSave tools plus the rules that `tokensave install` writes for Claude Code. A cost ratio of 0.50 means half the cost. If the range includes 1.00, we have not shown a difference.

<div class="table-scroll" role="region" aria-label="The latest result for each task and model" tabindex="0">

| Task | Model | Correct, without | Correct, with | Cost, without | Cost, with | Cost ratio (95% interval) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| [Find callers in TokenSave Core](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-24-release-rc8) | Haiku 4.5 | 16 of 20 | 18 of 20 | $3.50 | $1.02 | **0.28** (0.25 to 0.33) |
| [Find callers in Helix](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-24-release-rc8) | Haiku 4.5 | 20 of 20 | 20 of 20 | $1.76 | $0.85 | **0.48** (0.42 to 0.55) |
| [Find callers in Helix](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-22-helix-home-path-callers-sonnet-20) | Sonnet 5.6 | 20 of 20 | 20 of 20 | $1.31 | $0.88 | **0.67** (0.59 to 0.76) |
| [Fix a bug in two files of TokenSave Core](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-20-undecided-calls-16) | Haiku 4.5 | 8 of 16 | 8 of 16 | $4.97 | $4.27 | 0.88 (0.69 to 1.13) |
| [Find what a change breaks in Helix](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-22-helix-field-impact-20) | Haiku 4.5 | 3 of 20 | 8 of 20 | $3.61 | $3.58 | 1.00 (0.85 to 1.18) |
| [Find what a change breaks in ripgrep](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-22-ripgrep-loop-error-impact-20) | Haiku 4.5 | 18 of 20 | 16 of 20 | $2.59 | $2.80 | 1.06 (0.89 to 1.26) |
| [Add a feature to Helix](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-22-helix-short-hex-20) | Haiku 4.5 | 4 of 20 | 6 of 20 | $3.32 | $3.31 | 1.01 (0.88 to 1.17) |
| [Add a feature to Helix](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-22-helix-short-hex-sonnet-20) | Sonnet 5.6 | 20 of 20 | 20 of 20 | $2.25 | $2.48 | **1.10** (1.03 to 1.19) |

</div>

- **Costs** are Claude Code's estimates for all trials together, including the failed ones. They are not a bill.
- **Correct answers:** in none of these rows is the difference statistically significant. That does not prove that both are equally good.
- **Versions:** the two Haiku caller searches use 8.0.0-rc.8. The bug fix uses rc.6. The other five rows use rc.6 with a [fix for a wrong call link](#the-benchmark-found-a-real-bug). We built that version ourselves and never published it.

[Helix](https://github.com/helix-editor/helix), a text editor, and [ripgrep](https://github.com/BurntSushi/ripgrep), a search tool, are Rust projects that have nothing to do with TokenSave.

## How we measure

A small benchmark can show that a search is fast. It cannot show that an agent finishes its work for less money. The agent may ignore the tool, load the same code twice, misread an answer or give a wrong one. So we let a real agent do whole tasks.

- **Pairs.** Each repetition runs the task with and without TokenSave. Every trial gets a fresh copy of the code at a fixed commit and a new session. The order changes from one repetition to the next.
- **The same conditions.** Model, Claude Code version, prompt, built-in tools and limits are the same on both sides. TokenSave gets nine tools that only read. All editing is done with Claude Code's own tools.
- **Strict grading.** Hidden tests check code changes. For searches, the answer must be exactly the expected list of functions. No model grades another model.
- **The plan comes first.** Before a main run, we publish the task, the number of trials and the deciding measure. We do not extend or stop a run because of its results.
- **Everything is counted.** Failed trials stay in the cost. Interrupted runs and small trial runs are reported separately and never mixed in.

The main measure is the cost ratio. We divide the cost with TokenSave by the cost without it for each repetition and take the geometric mean, with a 95% interval. We call it a saving only if the whole interval is below 1.00 and there are not clearly fewer correct answers. An agent that gives up early is cheap, but not useful.

For correct answers, we use two tests, Fisher and McNemar. Their p-value says how likely such a difference would be by chance alone. Below 0.05, we call it significant.

We used Claude Haiku 4.5 and Claude Sonnet 5.6, with Claude Code 2.1.353 at first and 2.1.354 since 21 December. The [list of controls](https://github.com/tokensave-dev/tokensave-benchmarks/blob/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/CONTROLS.md) says what we keep equal, how we check it and what we cannot control.

## Finding callers: 33% to 72% cheaper

These tasks describe what a function does, without its name. The agent has to find the function and list all code that calls it, except tests. This is what a code graph is made for.

### TokenSave Core

The function has eight callers. We ran this task first with rc.6 and again with rc.8:

<div class="table-scroll" role="region" aria-label="Caller search in TokenSave Core, two runs with Haiku 4.5" tabindex="0">

| 20 trials each, Haiku 4.5 | rc.6 run, without | rc.6 run, with | rc.8 run, without | rc.8 run, with |
| --- | ---: | ---: | ---: | ---: |
| Correct answers | 12 | 20 | 16 | 18 |
| Estimated cost, all trials | $3.50 | $1.01 | $3.50 | $1.02 |
| Cost for each correct answer | $0.29 | $0.05 | $0.22 | $0.06 |
| Median input tokens | 614,451 | 107,862 | 614,427 | 120,530 |
| Median searches and file reads by the agent | 28.5 | 0 | 30 | 0 |

</div>

The cost ratio was 0.28 in both runs. In the rc.8 run, agents with TokenSave also needed 65% less time when both answers were correct.

**The correct answers need a closer look.** Without TokenSave, many trials did not fail because the agent found the wrong callers:

- In the first run, four of the eight failed trials ended without an answer, and three had the wrong format. Two of these three named all eight callers, and one only seven. One more answer named a wrong function.
- In the second run, three ran out of turns or money, and one named all eight callers in the wrong format. The two failed trials with TokenSave did the same.

So TokenSave helped the agent finish in time. It does not follow that its search is more exact. When we count only the pairs of the first run in which both answers were correct, the cost ratio is almost the same: 0.30.

[Report of the first run](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-20-source-reader-callers-20) · [Report of the second run](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-24-release-rc8)

### Helix

To see if this only works in our own code, we chose a similar task in Helix 25.07.1, which has about 96,000 lines of Rust. The function has seven callers in four files and three crates. We fixed the question and the answer before we tried TokenSave, and checked the answer with the Rust compiler.

We have run this task more often than any other. These are all main runs with the tools and the rules:

<div class="table-scroll" role="region" aria-label="All main runs of the Helix caller search" tabindex="0">

| Model | TokenSave | Correct, without | Correct, with | Cost, without | Cost, with | Cost ratio |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Haiku 4.5 | [rc.6](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-20-helix-home-path-callers-20) | 20 of 20 | 17 of 20 | $2.02 | $1.06 | 0.53 (0.43 to 0.65) |
| Haiku 4.5 | [rc.6 with the fix](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-21-helix-home-path-callers-isolated-20) | 20 of 20 | 19 of 20 | $1.69 | $0.98 | 0.58 (0.50 to 0.67) |
| Sonnet 5.6 | [rc.6 with the fix](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-22-helix-home-path-callers-sonnet-20) | 20 of 20 | 20 of 20 | $1.31 | $0.88 | 0.67 (0.59 to 0.76) |
| Haiku 4.5 | [rc.5](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-23-helix-home-path-callers-release-20) | 20 of 20 | 14 of 20 | $1.76 | $0.93 | 0.51 (0.45 to 0.59) |
| Haiku 4.5 | [rc.7](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-23-helix-home-path-callers-release-20) | 20 of 20 | 15 of 20 | $1.76 | $1.12 | 0.60 (0.49 to 0.72) |
| Haiku 4.5 | [rc.7](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-24-release-rc8) | 20 of 20 | 12 of 20 | $1.76 | $0.96 | 0.52 (0.42 to 0.64) |
| Haiku 4.5 | [rc.8](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-24-release-rc8) | 20 of 20 | 20 of 20 | $1.76 | $0.85 | 0.48 (0.42 to 0.55) |

</div>

The seven rows come from five runs: rc.5 and the first rc.7 row share the same trials without TokenSave, and so do the second rc.7 row and rc.8.

**The cost was lower in every run, but not every run counts as a saving by our own rule.** The agent without TokenSave was right every time. With rc.5 (14 of 20, McNemar p = 0.031) and in the second run of rc.7 (12 of 20, p = 0.008), clearly fewer answers were correct. The next section explains why.

With Sonnet the saving is smaller. Sonnet already works with few steps: about four model calls without TokenSave and three with it, against thirteen and seven for Haiku in the same build. Its input tokens hardly changed (ratio 0.93, 0.84 to 1.04). The saving came from writing less to the prompt cache and from shorter output.

## The benchmark found a real bug

While preparing the Helix task, we noticed that TokenSave linked one call to the wrong function: a test function with the same name in the same file. The part of TokenSave that links calls to functions preferred the closer function, although the calling code cannot reach it. We kept the task unchanged, ran it, and three answers with TokenSave missed a caller.

[Core pull request #113](https://github.com/tokensave-dev/tokensave-core/pull/113) fixed this and added six tests. The first release with the fix is rc.8, so we compared it with rc.7 on the same task:

<div class="table-scroll" role="region" aria-label="Release comparison on the Helix caller search" tabindex="0">

| Find callers in Helix, Haiku 4.5 | Without TokenSave | With rc.7 | With rc.8 |
| --- | ---: | ---: | ---: |
| Complete answers | 20 of 20 | 12 of 20 | 20 of 20 |
| Estimated cost, all trials | $1.76 | $0.96 | $0.85 |
| Cost for each complete answer | $0.088 | $0.080 | $0.043 |

</div>

**With rc.7, TokenSave was cheaper but worse than no TokenSave** (McNemar p = 0.008). The same was true for rc.5 in an earlier run (p = 0.031). Six of its eight failed answers missed only the caller affected by the bug. No rc.8 answer missed it. In that earlier run, nine of the eleven failed answers with rc.7 and rc.5 also missed only this caller.

If you use an earlier release candidate, we recommend [updating to rc.8](https://github.com/tokensave-dev/tokensave-cli/releases/tag/v8.0.0-rc.8).

There are limits to this result:

- We reused this task for the release comparison because we knew that rc.7 misses one of its callers. So the improvement does not carry over to other tasks. On the Core caller search, rc.8 gave 18 correct answers and rc.7 gave 19.
- Between rc.7 and rc.8, no difference in cost was shown on either task: 0.92 (0.76 to 1.12) and 0.93 (0.71 to 1.21).
- The releases also differ in other ways. The bug has a clear cause, but the run does not prove that the fix alone explains the better answers.

This is one of the most useful results so far. A comparison of cost alone would have hidden the problem.

## Fixing a bug: no saving shown

The task `undecided-calls` asks for a real bug fix in two files of TokenSave Core. A fix of only one file looks right, but the hidden tests catch it.

<div class="table-scroll" role="region" aria-label="Bug fix in TokenSave Core" tabindex="0">

| 16 trials each, Haiku 4.5, rc.6 | Without | With |
| --- | ---: | ---: |
| Correct fixes | 8 | 8 |
| Estimated cost, all trials | $4.97 | $4.27 |
| Cost for each correct fix | $0.62 | $0.53 |
| Mean time | 113.5 s | 113.9 s |
| Searches and file reads by the agent, total | 445 | 286 |
| TokenSave calls, total | 0 | 186 |

</div>

The cost ratio is 0.88 (0.69 to 1.13). The agent searched 36% less, but that did not lead to a proven saving. A smaller saving is possible, and this run cannot show it.

Eleven of the 16 agents with TokenSave used it. Seven of these 11 fixed the bug, against one of the five that did not use it. That looks good, but the agents chose this themselves, so it does not show that TokenSave was the reason.

[Report](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-20-undecided-calls-16)

## Finding what a change breaks: no saving shown

What if a data structure gets a new required field? Which functions have to change before the code compiles again? The Rust compiler gives the exact answer, so we can grade these tasks strictly. They are harder for TokenSave, because a list of callers does not contain the answer.

<div class="table-scroll" role="region" aria-label="Impact tasks in Helix and ripgrep" tabindex="0">

| 20 trials each, Haiku 4.5 | Helix, without | Helix, with | ripgrep, without | ripgrep, with |
| --- | ---: | ---: | ---: | ---: |
| Correct answers | 3 | 8 | 18 | 16 |
| Estimated cost, all trials | $3.61 | $3.58 | $2.59 | $2.80 |
| Median searches and file reads by the agent | 21.5 | 4.5 | 17.5 | 12 |
| Trials that used TokenSave | n/a | 20 | n/a | 12 |

</div>

- **Helix:** eight correct answers against three looks promising, but it can be chance (Fisher p = 0.16). No difference in cost was shown. TokenSave replaced most of the agent's searching, but needed about as many calls of its own.
- **ripgrep:** no difference shown in cost or correct answers. All six wrong answers, on both sides, missed the same function.

[Helix report](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-22-helix-field-impact-20) · [ripgrep report](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-22-ripgrep-loop-error-impact-20)

## Adding a feature: no saving, and once 10% more

The agent adds short color codes such as `#abc` to the themes of Helix, a feature that the project later got for real. The change touches two files that are easy to find.

<div class="table-scroll" role="region" aria-label="Feature task in Helix" tabindex="0">

| 20 trials each | Haiku, without | Haiku, with | Sonnet, without | Sonnet, with |
| --- | ---: | ---: | ---: | ---: |
| Correct changes | 4 | 6 | 20 | 20 |
| Estimated cost, all trials | $3.32 | $3.31 | $2.25 | $2.48 |
| Median input tokens | 454,451 | 491,354 | 53,174 | 90,803 |
| Trials that used TokenSave | n/a | 12 | n/a | 20 |

</div>

- **Haiku:** no difference shown. 29 of the 30 failed changes failed only one test, which checks a color with an unusual character. The real Helix change fails that test too.
- **Sonnet:** every change was correct, but TokenSave cost **10% more** (1.10, 1.03 to 1.19) and used 56% more input tokens. Every agent called TokenSave, and still searched and read almost as much as before: 121 times instead of 137.

[Haiku report](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-22-helix-short-hex-20) · [Sonnet report](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-22-helix-short-hex-sonnet-20)

## Why it helps in one task and not in another

**TokenSave saves when its answers replace the agent's own searching.** In the caller searches, the agent usually stopped searching by itself. In the other tasks, TokenSave was used on top, or needed about as many calls as it replaced:

<div class="table-scroll" role="region" aria-label="Searches with and without TokenSave, by task" tabindex="0">

| Median for each trial | Own searches, without | Own searches, with | TokenSave calls | Cost ratio |
| --- | ---: | ---: | ---: | --- |
| Four caller searches | 6 to 28.5 | 0 | 3 to 10.5 | 0.28 to 0.67 |
| Bug fix | 28 | 15 | 10.5 | 0.88, no difference shown |
| What breaks, Helix | 21.5 | 4.5 | 22.5 | 1.00, no difference shown |
| What breaks, ripgrep | 17.5 | 12 | 7 | 1.06, no difference shown |
| Feature, Haiku | 11 | 11 | 1 | 1.01, no difference shown |
| Feature, Sonnet | 7 | 6 | 3 | 1.10, higher |

</div>

This table covers the nine main runs up to 22 December.

### The tools have a fixed price

Before the agent does anything, it has to read what the tools do. TokenSave and its rules add about 2,900 tokens for Haiku and 3,900 for Sonnet to the first model call. Later calls probably carry them again, mostly at the lower price for cached text, but our records cannot confirm that.

In the Haiku caller search, the agent needed 7 model calls instead of 13, and TokenSave halved the size of the tool results. That earns back the fixed price. In the Sonnet feature task, it needed 5.2 calls instead of 4.5, so there was nothing to earn it back with.

Fewer searches do not always mean fewer input tokens. In 7 of the 20 pairs of the Sonnet caller search, the agent searched less but used more input tokens. The cost still fell in 6 of these 7, because the agent wrote less to the cache and gave shorter output. [Analysis of the overhead](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-22-mcp-context-overhead)

### Almost all of the time is the model

We also split each trial into starting up, waiting for the model and running tools. In the rc.8 caller search in Helix, a median trial took 19.3 seconds with TokenSave, and 0.14 of these were spent waiting for TokenSave. Without it, a trial took 38.1 seconds, and all tools together took 0.38. In every setup we ran, TokenSave's median share is at most 1.5% of a trial. The highest share in a single trial is 17.6%.

So a faster TokenSave would hardly make the agent faster. Fewer and better answers would.

### Building the index takes time too

We build a new index before every trial and measure it separately. If we count it, the picture changes:

<div class="table-scroll" role="region" aria-label="Time saved in caller searches, with and without index preparation" tabindex="0">

| Caller search, pairs with two correct answers | Agent only | Including the index |
| --- | ---: | ---: |
| TokenSave Core, Haiku, rc.8 | 65% less time | 59% less |
| Helix, Haiku, rc.8 | 51% less | 42% less |
| Helix, Sonnet, rc.6 with the fix | 25% less | **10% more** |

</div>

These are the latest runs. In earlier Helix runs with Haiku, the time saving was smaller, and with rc.5 and rc.7 none was shown once the index is counted.

In daily use, you build the index once and then only update it. Your numbers may then be closer to the first column, but we have not measured this yet.

## Do agents use the tools at all?

Not by themselves, at first. Our first live test had three pairs, and the agent never called TokenSave: the task named the file and the function, so there was nothing to search. TokenSave still added 4,928 to 6,919 input tokens to each pair. [Report](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-20)

### Instructions seemed to help

In a first caller search with five trials each, the tools alone made no visible difference: 3 of 5 correct answers with and without TokenSave, and a cost ratio of 0.98 (0.60 to 1.59). Only one agent used them. [Report](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-20-source-reader-callers)

Next, we compared three setups with five trials each: no TokenSave, only the tools, and the tools with the installed rules.

<div class="table-scroll" role="region" aria-label="Pilots with three setups, correct answers and cost" tabindex="0">

| Pilot, 5 trials each | Correct: without / tools / tools and rules | Cost: without / tools / tools and rules | Mean time: without / tools / tools and rules |
| --- | ---: | ---: | ---: |
| [Find callers in Core](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-20-guided-rules) | 4 / 3 / 5 | $0.86 / $0.77 / $0.34 | 59.5 / 68.1 / 32.0 s |
| [Fix a setting for Git worktrees](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-20-bug-tasks) | 5 / 5 / 5 | $1.05 / $0.95 / $0.85 | 46.0 / 62.3 / 56.9 s |
| [Fix a bug in two files](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-20-undecided-calls) | 2 / 2 / 4 | $1.36 / $1.71 / $1.29 | 99.5 / 130.9 / 88.4 s |

</div>

- **Caller search:** with the rules, 5 of 5 agents used TokenSave instead of 1 of 5.
- **Worktree fix:** 4 of 5 used it instead of 1 of 5. The rules made it cheaper in only three of five pairs, and slower in all five. We left out one repetition after a disk error and repeated it. We had already seen its two trials, one on each side, and both had failed to compile.
- **Bug fix:** only 1 of 5 used it even with the rules, and three of the four correct fixes came from agents that got no TokenSave answer. The lead of 4 to 2 is within chance (Fisher p = 0.52). A larger run with stricter tests ended 8 to 8.

In all pilots together, agents with the tools but without rules used TokenSave in 3 of 23 trials. This is not always so: in a [later run](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-23-helix-home-path-callers-skill-20) of the Helix caller search, 19 of 20 agents used it without rules, and it cost half as much as without TokenSave (0.50, 0.42 to 0.61). That run cannot be compared directly with the ones above, because the agent also had Claude Code's tool for opening skills.

### The first step often decides

In the nine main runs up to 22 December, 152 of 176 agents with TokenSave used it for their first search. Of the other 24, only three used it later. Haiku often started with its own tools in the bug, feature and ripgrep tasks. Sonnet always started with TokenSave, also in the feature task, where it cost more. **More use is not better by itself.**

### Better rules, not proven

Two agents called a tool by its short name, which Claude Code does not know. We [rewrote the rules](https://github.com/tokensave-dev/tokensave-cli/pull/1485) and tested old against new with five trials each on the bug fix. Agents used TokenSave in 5 of 5 trials instead of 4 of 5. Our target, set before the run, was at least 4 with the new rules and at most 2 with the old ones. **We missed it.** The old rules had reached only 1 of 5 before, which shows how little five trials can tell. No agent in this run used a short name, so the test does not show that this mistake is gone. [Report](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-20-rules-comparison)

### A skill that nobody opened

Claude Code can load skills, short guides that the agent opens when it needs them. We [offered a TokenSave skill](https://github.com/tokensave-dev/tokensave-benchmarks/tree/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/results/2026-12-23-helix-home-path-callers-skill-20) in 20 trials, and the agent opened it in none of them. Compared with the tools alone, no difference in cost was shown (0.98, 0.76 to 1.25). So we still do not know if the text of the skill helps. The skill comes from an open pull request and is not released.

### Calls that fail

In the nine main runs up to 22 December, 18 TokenSave calls failed in 176 trials, all of them to the tool that reads files. In 11 of them, the agent probably used parameter names that the tool does not know, and at least six times these seem to be the names from Claude Code's own reading tool. **This is not solved.** In the two rc.8 runs, 18 calls failed in only 40 trials, again all to this tool. In the 40 rc.7 trials of the same runs, 16 calls failed, so the two versions are about equal here. We want TokenSave to [accept those names too](https://github.com/tokensave-dev/tokensave-mcp/issues/84).

The full analysis is in [what the agents did](https://github.com/tokensave-dev/tokensave-benchmarks/blob/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/TRAJECTORY-FINDINGS.md).

## What did not work

- **Small samples.** Five trials for each setup misled us more than once. From the variation in the pilots, we calculated that about 15 to 20 pairs are needed to see a 30% lower cost, and 36 to 45 for 20%. To see the correct answers rise from 40% to 60%, we would need about 100 trials on each side.
- **Writing tests.** We tried two tasks in which the agent writes a test that catches a real bug. Haiku passed 1 of 12 and 0 of 4 trials, so the tasks could not compare anything, and we dropped them.
- **A second feature task.** We tried a feature in ripgrep, new character classes for its file patterns. Its last calibration had 1 correct change in 4 trials, and no agent used TokenSave in any calibration. So we have not planned a larger run.
- **Comparing rc.7 with rc.5.** The result was unclear: a ratio of 1.16 (0.98 to 1.38). It neither shows higher cost nor rules it out.
- **Interrupted runs.** The first two starts of the rc.8 comparison on Helix ended early, because of a failed setup check and a usage limit. We started again from zero and published the interrupted trials separately. We knew the partial results when we started again, but did not change the plan.

## Limits

- **Few tasks.** These are eight comparisons with one agent, two models and three Rust projects. They do not say how much you will save in your work, or in other languages.
- **Finding callers suits a code graph.** We chose the other tasks to see where the benefit ends.
- **Tools and rules together.** Most runs test both at once, as `tokensave install` sets them up. They do not test hooks, which a normal installation may add.
- **Correctness.** Twenty trials show large differences in cost, but not small differences in correct answers. "No difference shown" does not mean "equal".
- **Many comparisons.** The p-values are not corrected for the number of runs.
- **Costs are estimates** by Claude Code. Input tokens include text that is read from the cache at a lower price.
- **Times depend on the machine.** The runs used a computer in normal use, and another program was busy during much of the rc.7 and rc.5 comparison. Builds and tests also ran at the start of the ripgrep run. Costs do not depend on that.
- **Known code.** The projects are public, so the models may have seen them in training. That applies with and without TokenSave.
- **Early runs were less isolated.** In the runs of 20 December, including the bug fix, Claude Code used a normal home folder. No instructions were loaded. All later runs in this post use an isolated home. The Helix caller search was repeated that way, with a similar cost ratio. That run replaced a provisional one of the same day in a normal home, which had 20 of 20 correct answers without TokenSave, 19 of 20 with it and a cost ratio of 0.51.
- **Built-in plugins** of Claude Code may have been active on both sides, also in later runs.
- **Access to other files.** Until 23 December, agents on both sides could in theory open files outside their copy of the code. For the tasks with hidden tests, that includes the folder with the tests. The prompts did not mention it, but our records cannot show whether anyone did. The initial mitigation did not address every isolation path; see the 25 December update above.

## Try it yourself

The [benchmark repository](https://github.com/tokensave-dev/tokensave-benchmarks) has the records of every trial, the exact versions, the commands and [one table with all runs](https://github.com/tokensave-dev/tokensave-benchmarks/blob/2928480e7dfe2f599cfa4336078714d45eec0543/benchmarks/agent-pilot/RESULTS.md), also the pilots. The records leave out prompts, answers and local paths. That protects private data, but it also means that we cannot look up why a certain answer was wrong.

Strict isolation now requires Linux 6.12 or later and Bubblewrap with user namespaces. Do not use the unsandboxed override for confirmatory comparisons.

To repeat the main comparisons, build `tokensave-bench` and replace the path of the TokenSave program. **These commands call a paid model.** In this order, they find callers in Helix, find callers in TokenSave Core and fix the bug in two files. Each one stops starting trials when the estimated cost could pass the limit that you give in cents. The three limits together are $32.89:

```sh
tokensave-bench agent run --task helix-home-path-callers --arms baseline,tokensave_guided \
  --repetitions 20 --total-budget-cents 902 --tokensave /path/to/tokensave --out helix.jsonl

tokensave-bench agent run --task source-reader-callers --arms baseline,tokensave_guided \
  --repetitions 20 --total-budget-cents 902 --tokensave /path/to/tokensave --out core.jsonl

tokensave-bench agent run --task undecided-calls --arms baseline,tokensave_guided \
  --repetitions 16 --total-budget-cents 1485 --tokensave /path/to/tokensave --out bug.jsonl
```

Then create the report, which costs nothing:

```sh
tokensave-bench agent report --input helix.jsonl
```

`tokensave-bench agent plan` shows a run and its highest cost before you start it. The [README](https://github.com/tokensave-dev/tokensave-benchmarks#rust-agent-pilot) explains the login and all options.

## What's next

1. **Compare every new release with the one before it,** with the same tasks and a run without TokenSave, as we did for rc.8.
2. **More kinds of tasks,** especially more features, bug fixes and a test-writing task that works.
3. **Less overhead.** Shorter tool descriptions and smaller answers, and rules that leave simple edits to the agent's own tools. These are ideas that we still have to test.
4. **Test hooks on their own,** and find out why the agent never opens the skill.
5. **Other agents,** once the comparisons with Claude Code are stable.

You can follow the work in [issue #3](https://github.com/tokensave-dev/tokensave-benchmarks/issues/3) and [issue #52](https://github.com/tokensave-dev/tokensave-benchmarks/issues/52).

## What we take from this

Historical runs suggest that TokenSave may make finding callers cheaper and faster, but the affected comparisons need revalidation under strict isolation. They do not establish savings for every task. Before rc.8, a bug made it miss a caller in our Helix task. The runs without a saving and the missed callers taught us as much as the best numbers.

We will keep doing this: measure what real agents do, fix what goes wrong, and run the same tasks again.

Do you have a task where TokenSave helps or gets in the way? Please [tell us about it](https://github.com/tokensave-dev/tokensave-benchmarks/issues/3).
