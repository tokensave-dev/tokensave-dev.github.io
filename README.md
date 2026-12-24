# TokenSave Website

The independent Astro product website for [tokensave.dev](https://tokensave.dev/). Technical documentation lives at [docs.tokensave.dev](https://docs.tokensave.dev/), built from the [`tokensave-docs`](https://github.com/tokensave-dev/tokensave-docs) repository.

## Routes

| Route | Purpose |
|---|---|
| `/` | Product, installation CTA, supported integrations and live community counter |
| `/vs` and `/vs-*` | Comparison hub and eight migrated comparisons |
| `/screenshots/` | Captures of the terminal app with commands and shortcuts |
| `/benchmarks/` | Benchmark evidence, methodology and caveats |
| `/blog/` | Product news and articles |
| `/changelog/` | GitHub releases |
| `/community/` | Support and contribution links |
| `/accessibility/` | Accessibility statement and how to report barriers |
| `/docs/*` | Redirects to the equivalent page on [docs.tokensave.dev](https://docs.tokensave.dev/) |

Comparison pages and the logo are migrated from [`aovestdipaperino/tokensave-cloud`](https://github.com/aovestdipaperino/tokensave-cloud), baseline `7d7d1880affe57b9f44702a406289279c6e4cf3a`. See their source and licenses for provenance. The existing Worker, `POST /increment`, Redis, telemetry configuration, and secrets remain owned by `tokensave-cloud`.

## Develop

Requirements: Node.js 20+ and npm.

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

`npm run links` checks internal route references. The production build is static and self-contained; it does not fetch files or dependencies from the docs repository. Set `PUBLIC_COUNTER_API_URL` at build time only when the public counter Worker URL changes; it is a public read endpoint, never a secret.

## CI, deployment and rollback

Pull requests run the independent install, link check, Astro check and production build. Production hosting/domain configuration is intentionally not changed by this repository until maintainers verify staging, ownership, HTTPS, redirects and rollback.

For a future cutover, deploy a reviewed commit to a preview first; validate the route and counter checklist below; record the currently served build and its rollback procedure; then have an authorized maintainer perform the host/domain switch. Roll back by redeploying the recorded prior build and restoring the prior host routing. Do not remove the existing `tokensave-cloud` deployment or claim `tokensave.dev` concurrently.

## Validation checklist

- Check all eight `/vs-*` routes, `/vs`, and their assets at desktop and mobile widths.
- Test counter success, empty/error response and unavailable Worker states. The website only reads `GET /total` and `GET /countries`; no credentials are used.
- Confirm every `/docs/*` route redirects to the equivalent page on docs.tokensave.dev.
- Run `npm run test:a11y` and `npm run lighthouse` (see [ACCESSIBILITY.md](ACCESSIBILITY.md)); check keyboard access, reduced motion, contrast, canonical URLs, sitemap and robots output in the generated site.
- Verify staging HTTPS and the host's rollback path before any production change.

## Contributing

Use focused branches and pull requests. Keep technical guides in `tokensave-docs`, verify version-sensitive claims against released TokenSave, and include sources/methodology for benchmarks and comparison claims. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

The migrated comparison source retains its upstream MIT and Apache-2.0 license texts. Imported assets and text retain original attribution; see [PROVENANCE.md](PROVENANCE.md).
