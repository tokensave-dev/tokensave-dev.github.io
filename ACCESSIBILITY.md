# Accessibility

This document describes the accessibility goals of the TokenSave website, how they are tested, and what contributors need to preserve. The public statement is at [`/accessibility/`](https://tokensave.dev/accessibility/) (source: `src/pages/accessibility/index.astro`).

## Objectives and target

- **Target:** [WCAG 2.2](https://www.w3.org/TR/WCAG22/) Level AA on every public page.
- **Status:** partially conformant. Automated checks pass and the issues found in the December 2026 audit are fixed, but there has been no independent audit and no systematic screen-reader test matrix (see [Known limitations](#known-limitations)). Do not describe the site as "fully WCAG compliant".
- **Non-goals:** the site must keep its existing visual identity: a dark, monospace, GitHub-palette design.

## Supported features

| Area | What the site does | Where |
|---|---|---|
| Landmarks and structure | `header`/`nav`/`main`/`footer` on every page; one `h1`; no skipped heading levels; unique page titles; `lang="en"` | `src/layouts/SiteLayout.astro` |
| Bypass blocks | "Skip to main content" link (first tab stop) on all pages | `SiteLayout.astro` |
| Focus | 3 px `:focus-visible` outline in `--focus` (dark #58a6ff: 7.5:1 on `--bg`, 6.9:1 on `--card`; light #0969da: 5.2:1 on `--bg`); `Highlight` in forced-colours mode | `SiteLayout.astro` |
| Current location | `aria-current="page"` (exact page) or `"true"` (section) in the main navigation, shown with an underline as well as colour | `SiteLayout.astro` |
| Contrast | Text ≥ 4.5:1 in both themes; code highlighting uses Shiki `github-dark-default` on `--card` (comments 5.6:1, previously 3.6:1 with `github-dark`); code blocks stay dark in the light theme because `github-light-default` comments are only 4.25:1 on the light `--card` | `astro.config.mjs` |
| Links | In-text links are underlined, so they are not distinguished by colour alone | `SiteLayout.astro`, `public/vs-assets/style.css` |
| Tables | Comparison tables use `<th scope="col">` and `<th scope="row">`; every wide table sits in a named, focusable `role="region"` that scrolls horizontally | `src/comparisons/*.html` |
| Code blocks | `pre` blocks are focusable so they can be scrolled with the keyboard; the install snippet is a labelled region | Shiki default, `src/pages/index.astro` |
| Video | The home page introduction video has native controls, never autoplays, has English captions on by default (`public/video/tokensave-intro.en.vtt`), a full transcript in a `details` element below it, and a download link as fallback. A 3 px focus ring surrounds the player while any of its built-in controls has focus | `src/pages/index.astro`, `SiteLayout.astro` |
| Dynamic content | Counter total and status are `aria-live="polite"`; contributing countries are a named, sorted list of country names (via `Intl.DisplayNames`) under a visible "Contributing countries (N)" heading; the world map above it fills the same countries in green (≥ 3:1 against the other countries in both themes, `Highlight` in forced-colours mode), shows each country's name in a tooltip on hover or tap (dismissed with Escape), and is `aria-hidden` because the list carries the same information. The list is visually hidden: names appear only in the map tooltip, and screen readers get the list. The map zooms and pans with native buttons (Zoom in, Zoom out, Reset zoom), with the keyboard once focused (a named group: arrow keys, + and -, 0), by drag, pinch, double-click or Ctrl/⌘ + scroll; a plain scroll still scrolls the page | `src/pages/index.astro` |
| Motion | `prefers-reduced-motion: reduce` disables all transitions and animations | `SiteLayout.astro` |
| Reflow | No horizontal page scrolling at 320 CSS px, at 200% text size or with WCAG 1.4.12 text spacing; wide tables and code scroll inside their own region | Tested in `tests/a11y/layout.spec.js` |
| Colour scheme | Dark and light themes with matching `color-scheme`. By default the site follows `prefers-color-scheme`. A theme toggle in the header (a native `<button>` named "Switch to light theme" or "Switch to dark theme") shows a sun in the dark theme and a moon in the light theme; the choice is stored in a cookie shared with docs.tokensave.dev and applied before first paint, and switching back to the system theme clears it. Same control and palettes as docs.tokensave.dev | `SiteLayout.astro`, `src/components/ThemeToggle.astro`, `src/components/ThemeInit.astro` |

## Testing methodology

### Automated (runs in CI on every pull request)

The `accessibility` job in `.github/workflows/ci.yml` builds the site and runs:

1. **Playwright + axe-core** (`npm run test:a11y`, specs in `tests/a11y/`), in a desktop (1280×800) and a mobile (Pixel 7) project:
   - `axe.spec.js`: every page in `dist/`, with the OS colour scheme emulated as both dark and light, using the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` and `best-practice`. **Any critical or serious violation fails the build.** Moderate and minor findings are attached to the report as annotations.
   - `keyboard.spec.js`: the skip links; every tab stop on representative pages is reached in order, has a visible focus indicator and does not trap focus; `aria-current` in the navigation.
   - `layout.spec.js`: reflow at 320 px, 200% text, text-spacing overrides, landscape phone and reduced motion.
   - `semantics.spec.js`: landmarks, headings, titles, `alt` attributes, table headers and regions, and the counter's announced success and error states.
2. **Lighthouse CI** (`npm run lighthouse`, config in `lighthouserc.json`): **an accessibility score below 100 on any audited page fails the build.** Performance, SEO and best-practice scores are reported as warnings.

Network access is stubbed in the Playwright tests (analytics blocked, counter mocked), so results are deterministic.

### Manual (before releases and for significant UI changes)

- Navigate every changed page with the keyboard only (Tab, Shift+Tab, Enter, arrow keys inside scroll regions).
- Zoom to 200% and 400%, and check a 320 px wide window.
- Check with a screen reader (NVDA + Firefox or Chrome on Windows, VoiceOver + Safari on macOS/iOS, TalkBack on Android) where available.
- Check Windows High Contrast / forced-colours mode, and `prefers-reduced-motion`.
- Optional: [WAVE](https://wave.webaim.org/) and the [Nu HTML Checker](https://validator.w3.org/nu/) on the built pages.

## Running the tests locally

```sh
npm ci
npx playwright install chromium   # first time only
npm run build
npm run test:a11y                 # all projects
npx playwright test --project=desktop tests/a11y/axe.spec.js   # a subset
npm run lighthouse                # Lighthouse CI against dist/
```

`npm run test:a11y` starts `astro preview` on port 4321, or reuses one that is already running (set `A11Y_PORT` to change the port). Run `npx playwright show-report` to view the HTML report after a CI-style run.

## Known limitations

- **Small countries on the contributor map.** The map is drawn at 1:110m scale, so very small countries (for example Singapore or Malta) have no shape on it. They stay visible by name in the list below the map.
- **Country names on the contributor map need a pointer.** Names of contributing countries drawn on the map appear only in a hover or tap tooltip; sighted keyboard-only users see the map colours and the country count but not the names. Screen reader users get the full list.
- **Small type on comparison pages.** The migrated comparison pages use small type (down to about 10 px) on desktop. Text scales with browser zoom and text settings (WCAG 1.4.4 is met), and the smallest labels are raised to at least 12 px on phones, but desktop reading comfort could be better.
- **Third-party analytics.** Comparison pages load Google Analytics. It is not part of the accessible interface, but it is outside our control.
- **Video audio description not reviewed.** The introduction video's narration describes its content and the transcript reproduces it, but nobody has yet checked that the visuals show nothing the narration leaves out (WCAG 1.2.5).
- **Reporting needs a GitHub account.** There is currently no email or form alternative.
- **Untested combinations.** No systematic screen-reader matrix or testing with users with disabilities has been done yet. Automated tools find only part of the possible issues.

## Contributor guidelines

- Use native elements (`a` for links, `button` for actions and “On this page” entries, and native tables, headers and lists). Add ARIA only when no native element fits, and never put `aria-label` on a plain `div` or `span`.
- Keep one `h1` per page and do not skip heading levels.
- Every image needs `alt`: describe informative images, and use `alt=""` for decorative ones. Inline SVG icons need `aria-hidden="true"`, or a `<title>` if they are the only content of a control. Icon-only controls need an accessible name that includes any visible text.
- Do not convey meaning with colour alone; underline links inside text.
- Check contrast against `--bg` (#0d1117) and `--card` (#161b22): 4.5:1 for text, 3:1 for large text, UI boundaries and focus indicators. Never remove the focus outline.
- Anything that scrolls on its own (`overflow:auto`) must be focusable (`tabindex="0"`) and, unless it is a `pre`, have `role="region"` with a name.
- Gate non-essential motion behind `prefers-reduced-motion`; never flash more than three times a second.
- Announce asynchronous results (copy-to-clipboard confirmations, loading or error states) with a polite live region that exists before it is updated.
- Charts or visual statistics need an equivalent text or table alternative.
- Click and tap targets should be at least 24×24 CSS px, or spaced so a 24 px circle fits (WCAG 2.5.8).
- Run `npm run build && npm run test:a11y` before opening a pull request. Do not disable axe rules or lower thresholds to make CI pass: fix the issue, or document a justified exception here and in the PR.

## Reporting accessibility issues

Open an issue in [tokensave-dev/tokensave-dev.github.io](https://github.com/tokensave-dev/tokensave-dev.github.io/issues/new?labels=accessibility&title=Accessibility%3A%20) with the `accessibility` label. Include the page URL, what you were trying to do, and your browser, operating system and assistive technology.
