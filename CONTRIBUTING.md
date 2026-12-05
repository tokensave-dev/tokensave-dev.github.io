# Contributing

- Keep this repository focused on product and editorial pages; technical guides belong in `tokensave-docs`.
- Confirm version-specific claims against a released CLI and include benchmark sources and methodology.
- Use semantic HTML, keyboard-accessible controls, responsive layouts and reduced-motion-safe effects.
- Run `npm ci`, `npm run check`, `npm run links`, `npm run build` and `npm run test:a11y`. Follow the accessibility guidelines in [ACCESSIBILITY.md](ACCESSIBILITY.md).
- Changes to the counter must remain read-only: only public `GET /total` and `GET /countries` endpoints are used here. Backend writes and secrets remain in `tokensave-cloud`.
- Do not change production DNS, domain claims or hosting settings in a pull request.

## Release and rollback

Merge only after independent CI passes and a preview has been reviewed on desktop/mobile. A domain cutover requires separate maintainer verification of host ownership, HTTPS, legacy paths and rollback. Record the current production commit/hosting state first. Roll back by restoring the prior static deployment and routing; do not remove the live cloud deployment until the replacement is verified.
