---
title: "Making TokenSave more accessible"
description: "How keyboard navigation, readable themes, accessible media and automated testing make the TokenSave website easier to use."
date: 2026-12-09
tags: [website, accessibility]
---

Accessibility should be part of building developer tools, not an afterthought. Over the past week, we have improved the TokenSave website to make it easier to explore our features, benchmarks and community resources, regardless of how visitors interact with the web.

Our target is [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/). We are working toward that target while preserving the site's visual identity.

## What has changed

- **Keyboard navigation:** skip-to-content links, a visible three-pixel focus outline, current-page indicators and keyboard-scrollable tables and code blocks.
- **Semantic structure:** meaningful landmarks, logical headings, table headers, accessible control names and polite announcements for community counter updates.
- **Readability:** improved text and syntax-highlighting contrast, underlined links, support for forced colours and larger small-screen labels.
- **Flexible layouts:** reflow at 320 CSS pixels, 200% text resizing, text-spacing overrides and support for reduced-motion preferences.
- **Light and dark themes:** the site follows your system by default. A header toggle lets you choose a theme, and your preference is shared with [the documentation](https://docs.tokensave.dev/).
- **Accessible media:** the introduction video has native controls, English captions enabled by default, a transcript and no autoplay.
- **Community map:** native zoom controls, keyboard panning and zooming, and a text alternative listing contributing countries for screen readers.

## Measuring the improvements

The [December 5 accessibility audit](https://github.com/tokensave-dev/tokensave-dev.github.io/pull/5) recorded the following results on the site as it existed at that time:

| Metric | Before | After |
| --- | --- | --- |
| Serious axe-core rule findings across tested configurations | 126 | 0 |
| Affected nodes | 664 | 0 |
| Lighthouse accessibility | 15 pages scored 95–96 | All 31 pages scored 100 |
| HTML validation errors | 1 | 0 |

All 257 tests in the original accessibility regression suite passed. These are historical audit results, not a fresh measurement of the current deployment. The site and its test suite have since evolved.

## Keeping accessibility in CI

Accessibility is now part of our pull request checks. Playwright and axe-core scan built pages at desktop and mobile sizes, with light and dark system preferences. Additional tests cover keyboard navigation, focus, semantic structure, text resizing, reflow and reduced motion.

Critical or serious axe-core findings fail CI, and Lighthouse CI requires an accessibility score of 100 on its audited pages. Reports are retained for review. Contributors can find the testing instructions and design guidelines in [ACCESSIBILITY.md](https://github.com/tokensave-dev/tokensave-dev.github.io/blob/main/ACCESSIBILITY.md).

## What remains to be done

Automated checks cannot establish full WCAG compliance. We describe the website as partially conformant: an independent audit and systematic testing with screen readers and people with disabilities are still needed. The contributor map has limitations for sighted keyboard-only visitors, and the introduction video's audio-description needs have not been independently reviewed.

Read our [accessibility statement](/accessibility/) for more information. If you encounter a barrier, please [report an accessibility issue](https://github.com/tokensave-dev/tokensave-dev.github.io/issues/new?labels=accessibility&title=Accessibility%3A%20) with the page, the task you were attempting and your browser or assistive technology.

We want accessibility to remain a measurable, ongoing part of TokenSave's development.

## Further reading

- [Accessibility audit and regression tests](https://github.com/tokensave-dev/tokensave-dev.github.io/pull/5)
- [Theme toggle](https://github.com/tokensave-dev/tokensave-dev.github.io/pull/8) and [shared website and documentation preference](https://github.com/tokensave-dev/tokensave-dev.github.io/pull/38)
- [Captioned introduction video](https://github.com/tokensave-dev/tokensave-dev.github.io/pull/13)
- [Keyboard-accessible map controls](https://github.com/tokensave-dev/tokensave-dev.github.io/pull/34)
