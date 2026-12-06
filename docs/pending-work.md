# Pending work (handoff, 6 December 2026)

Work requested on 6 December 2026 and not finished yet. Pick it up from here, then delete this file in the PR that completes the last item.

## Open pull requests to follow up

| PR | Branch | State when this note was written |
|---|---|---|
| #14 Contributor world map | `feat/contributor-map` | CI `build` failed on `npm run check`; fixed in `3eea993` (typed `Set<string>`, added `@types/d3-geo`, `@types/topojson-client`). Full CI sequence incl. Lighthouse passed locally. Check that CI is green. |
| #15 Benchmarks summary | `feat/benchmarks-summary` | Opened; local checks pass. |
| #16 Remove back-link bar on `/vs` | `fix/remove-comparison-backlink` | Opened. The eight `/vs-*` pages keep their "← all comparisons" bar on purpose; remove it too only if wanted. |
| #17 Remove "Follow development" from `/blog/` | `fix/blog-remove-follow-development` | Opened. |
| #18 Lighthouse "GitHub token not set" | `ci/lighthouse-github-token` | Opened. Replaces `lhci autorun` with `scripts/lighthouse.mjs` (collect → assert → upload); verified pass and fail paths locally. |

## 1. Changelog page: latest CLI and plugins changelog (not started in code)

Request: "In the changelog page add the latest changelog for both CLI and plugins. Add a rule in both [repositories] to update it while releasing. Remove the link of 'TokenSave GitHub releases'."

Findings so far:

- Page: `src/pages/changelog/index.astro`. It only contains a paragraph linking to `https://github.com/aovestdipaperino/tokensave/releases` (an outdated repository name). Remove that link.
- **CLI** (`tokensave-dev/tokensave-cli`): `CHANGELOG.md` in Keep a Changelog format. On 6 December 2026, master `38c867ad`: latest stable release **7.19.1** (2026-12-05, republish of 7.19.0), prereleases **8.0.0-rc.1** and **8.0.0-rc.2** (2026-12-05), plus an `[Unreleased]` section. Decide whether "latest" means the latest stable release, the latest prerelease, or both (suggested: latest stable plus latest prerelease, clearly labelled).
- **Plugins** (`tokensave-dev/tokensave-plugins`): no `CHANGELOG.md`, no GitHub releases and no tags on `origin/main`. There is nothing to show yet. Either the plugins repository starts a `CHANGELOG.md` (ask the maintainer), or the page states that plugin releases are not versioned yet.
- Suggested implementation: keep the entries as Markdown in this repository (for example an Astro content collection `src/content/changelog/{cli,plugins}.md`) rendered on the page, so the release rule below is "copy the new section here".
- Release rules: add a step to the release checklist / `AGENTS.md` of **tokensave-cli** and **tokensave-plugins**: "When publishing a release, update the latest changelog on tokensave.dev (`tokensave-dev.github.io`, `src/content/changelog/…`) in the same release." These are PRs in those two repositories (the local CLI clone also has a `fork` remote, `atontini/tokensave`).

## 2. Community page redesign (not started)

Branch name requested: `feature/community-page-redesign`, from the latest `main`. Full brief as given by the user:

<details>
<summary>Community page brief</summary>

### Objective

Redesign and improve the Community page on `tokensave.dev` to reflect the new `tokensave-dev` organization structure, provide clear contribution and support pathways and improve the overall user experience. The Community page should become the central entry point for users, contributors and sponsors.

### 1. Preliminary investigation

- Inspect the current website repository and its architecture.
- Use TokenSave to navigate the codebase and locate the Community page, shared components, navigation and footer. Refresh the TokenSave index if necessary.
- Inspect all existing links, including their actual `href` attributes.
- Verify the current repository names, responsibilities and availability within `tokensave-dev`.
- Check whether organization-level GitHub Discussions, shared contribution guidelines, a code of conduct and security policies already exist.
- Identify outdated references to `aovestdipaperino/tokensave`.
- Do not assume that repository names or destinations are correct. Verify them before implementation.

### 2. Get Help section

Replace the generic card with a structured section explaining where to go, each with a short description and a direct link:

- **Questions and ideas:** organization-level GitHub Discussions if enabled, otherwise Discussions of `tokensave-cli`.
- **CLI bugs:** issues in `tokensave-dev/tokensave-cli`.
- **Agent integration problems:** issues in `tokensave-dev/tokensave-plugins`.
- **Documentation issues:** issues in the repository responsible for the documentation website.
- **Security vulnerabilities:** the applicable security policy and private vulnerability reporting. State clearly that vulnerabilities must never be reported in public issues. Do not advertise private vulnerability reporting unless it is enabled; report missing security infrastructure.

### 3. Contribute section

A repository overview (verify responsibilities and deployment destinations):

| Repository | Responsibility | Where to start |
|---|---|---|
| `tokensave-cli` | CLI, MCP server and user-facing orchestration | Good first issues |
| `tokensave-core` | Core indexing, search and graph engine | Core bugs and improvements |
| `tokensave-plugins` | Agent integrations, hooks and plugins | Integration issues |
| `tokensave-docs` | Documentation, if still maintained separately | Documentation improvements |
| `tokensave-dev.github.io` | Website or documentation hosting | Accessibility and website improvements |

- Include any other public repository responsible for the main website. Do not expose private repositories or advertise archived ones.
- Reflect the TokenSave 8 split: engine → `tokensave-core`; CLI → `tokensave-cli`; agent integrations → `tokensave-plugins`; website and docs → their repositories. (Note: since 6 December 2026 the MCP server and hooks moved to the `tokensave-mcp` crate/repository, per the CLI changelog; verify and include it.)
- For each: direct link, concise description, contribution opportunities, the `good first issue` label only where it exists.
- Link shared `CONTRIBUTING.md` and `CODE_OF_CONDUCT.md` if they exist (check `tokensave-dev/.github`); report gaps instead of adding organization-wide files.

### 4. Sponsor section

- Keep the existing GitHub Sponsors and Ko-fi links unless invalid; do not replace `aovestdipaperino` with `tokensave-dev` in funding URLs; do not create organization sponsorship accounts.
- Say that sponsorship supports the maintainer, not the organization. Suggested wording: "TokenSave is an independent open-source project. Your sponsorship supports its maintainer and helps fund ongoing development, maintenance, infrastructure and community support."
- Do not imply a company or foundation. Welcoming, not overly prominent.

### 5. Community and announcement channels

Links to existing official channels: GitHub organization, GitHub Discussions, LinkedIn, X, Bluesky, Changelog and release announcements. Verify ownership and validity; do not invent accounts or placeholder URLs; do not duplicate Blog or Changelog content.

### 6. Global navigation and footer

- Generic GitHub link → `https://github.com/tokensave-dev`; keep repository-specific links where context requires.
- Replace links to the former personal repository; keep intentional personal sponsorship and maintainer links.
- Consistent naming and branding; remove duplicated, obsolete or misleading community links.

### 7. Design and accessibility

Keep the visual identity; light and dark themes; responsive; no oversized cards or empty space; clear hierarchy Get Help / Contribute / Follow / Sponsor; readable type and contrast; meaningful link names; full keyboard access with visible focus; semantic HTML and heading levels; no horizontal overflow on mobile; WCAG 2.2 AA; no new dependencies or client-side JavaScript. Responsive table or accessible cards for the repository overview.

### 8. Validation

Build; run all checks (`npm test`, `npm run links`, `npm run check`, `npm run build`, `npm run test:a11y`, `npm run lighthouse`); verify new and modified external links; check desktop, tablet and mobile in light and dark themes; keyboard navigation; no regressions on other pages; search for remaining `aovestdipaperino/tokensave`; confirm personal sponsorship links unchanged; never claim a test passed unless it ran.

### 9. Git workflow

Branch `feature/community-page-redesign` from latest `main`; follow `AGENTS.md`; use TokenSave for exploration; keep changes focused; descriptive commits; push and open a PR; do not merge.

### 10. Final report

Changes; previous and new link destinations; verified repository responsibilities; accessibility improvements; validation results; light and dark screenshots; missing organization infrastructure (Discussions, security policies, contribution guidelines); unresolved links or decisions needing maintainer approval; PR URL.

</details>

Known starting points: `aovestdipaperino/tokensave` links still appear in at least `src/pages/changelog/index.astro`, and the community page is `src/pages/community/`. Run `grep -rn "aovestdipaperino" src public` for the full list.
