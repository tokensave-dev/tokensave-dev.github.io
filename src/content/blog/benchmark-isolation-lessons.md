---
title: "Benchmarking AI agents is hard: how we addressed evaluation leakage"
description: "What an isolation audit revealed about our agent benchmarks, how we hardened the runner, and what remains to be validated."
date: 2026-12-25
tags: [benchmarks, agents, security, mcp]
---

A benchmark should measure how well an agent solves a task, not how much of the evaluation environment it can discover. While reviewing the TokenSave benchmark runner, we found that this boundary was not sufficiently enforced.

Of 52 historical benchmark record files, 46 came from runs where at least one isolation weakness was possible. We reproduced the weaknesses in controlled tests, but found no record showing that an agent actually exploited them. This is not evidence that 46 results were incorrect. It is evidence that our methodology needed stronger controls.

This article explains what we found, what we changed, and what we still need to validate.

## Where the boundary failed

Our experiments compare coding agents with and without TokenSave on pinned repositories. Agents search code or produce patches, and deterministic graders evaluate their answers. A fresh checkout and a fresh session are useful controls, but neither is a security boundary.

The [isolation audit](https://github.com/tokensave-dev/tokensave-benchmarks/blob/main/benchmarks/agent-pilot/ISOLATION.md) identified several classes of exposure:

| Weakness | Why it matters |
| --- | --- |
| Held-out tests accessible in earlier runs | An agent could potentially discover the expected behavior before submitting a patch. |
| Cross-project access through the graph root | TokenSave-enabled agents could potentially retrieve information outside the intended repository. |
| Operator files and credentials accessible to graded code | Untrusted code could reach resources unrelated to the experiment. |
| Shared grading state | One patch could affect a subsequent grade. |
| Insufficient process and IPC isolation | Workloads could interact with host resources or survive beyond their trial. |

The graph-root issue is especially relevant to fairness because it was specific to the TokenSave arms. We cannot assume that both sides of the comparison were equally exposed.

These are weaknesses in the experimental setup; they do not establish that TokenSave itself leaked customer data or that an agent cheated.

## Why filesystem restrictions alone were not enough

Our first implementation used Landlock for filesystem restrictions. Successive reviews showed that the threat model also needed to account for process lifetime, IPC, inherited resources and mutable grading state.

The lesson was that restricting file access alone does not make an arbitrary agent session or its generated code independent of the host. The evaluation boundary must cover the agent, its tools, the code it produces and the grader.

## How we hardened the runner

In [PR #112](https://github.com/tokensave-dev/tokensave-benchmarks/pull/112), we introduced a layered design:

- Bubblewrap provides isolated filesystem, process and IPC environments.
- Landlock adds restrictions on signals and abstract sockets.
- Graders run without network access and start from fresh copies, preventing one patch from changing a later grade.
- Host resources that are not required by the workload are withheld.
- The runner checks required isolation layers before starting paid calls and refuses to proceed if a layer is missing.

Strict isolation currently requires Linux 6.12 or later and Bubblewrap with user namespaces. An explicit unsandboxed override remains available and is recorded in the run manifest. Such runs should not be used as confirmatory evidence under the strict methodology.

## What we verified

The PR reports negative controls that reproduce the weaknesses before the corresponding fixes and verify the protections afterward. Tests with the real TokenSave 8.0.0-rc.8 server passed, as did the Rust test suite with lite features. The pinned tasks and five Cargo graders were exercised, although only one of those graders was rerun after the final sandbox change.

This is meaningful engineering validation, but it is not the same as repeating the original agent experiments. At the time of writing, no paid live-agent session has been run under the new sandbox. A residual process-startup race and other reliability limitations remain tracked in [issue #113](https://github.com/tokensave-dev/tokensave-benchmarks/issues/113).

## What happens to the published results?

We are preserving the original measurements and marking affected records rather than silently replacing them. The [original benchmark report](/blog/real-world-agent-benchmarks/) now carries a methodological disclosure.

The next steps are to resolve remaining isolation issues, run a live-agent smoke test, repeat affected comparisons with pinned configurations, and publish the new records alongside the originals. We will reassess correctness and cost rather than assume the original conclusions hold.

The audit estimates a maximum of $159.24 to repeat the affected main experiments. Those reruns have not started.

## Lessons for agent benchmark developers

Treat the evaluation environment as part of the experiment, not merely infrastructure. Keep held-out answers outside the agent's reach, constrain tool servers as well as agents, isolate untrusted grading workloads, and prevent state from crossing trial boundaries. Test the boundaries with negative controls and record whether isolation was actually enforced.

Finally, distinguish observed contamination from possible contamination, and distinguish implemented protections from independently revalidated results.

A benchmark is useful when it helps us discover what is wrong, including what is wrong with the benchmark itself.

Follow the ongoing work in [issue #104](https://github.com/tokensave-dev/tokensave-benchmarks/issues/104) and [issue #113](https://github.com/tokensave-dev/tokensave-benchmarks/issues/113).
