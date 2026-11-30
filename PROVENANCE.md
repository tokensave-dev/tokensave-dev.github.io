# Migration provenance

- Frontend baseline: [`aovestdipaperino/tokensave-cloud`](https://github.com/aovestdipaperino/tokensave-cloud), commit `7d7d1880affe57b9f44702a406289279c6e4cf3a`.
- The comparison hub, eight comparison HTML pages and comparison CSS are copied from that baseline and remain separate static pages under `public/`.
- The TokenSave logo is imported from `logo.png` in that baseline.
- Upstream license texts are retained as `LICENSE-MIT` and `LICENSE-APACHE`. Existing SignPath attribution remains on the homepage.
- The original homepage's counter read behavior is reimplemented against the existing public Worker (`GET /total`, `GET /countries`). No backend, write route, Redis configuration, key or secret is migrated.
- Historical analytics code is not carried forward. Analytics must not be reintroduced without reviewing consent and privacy requirements.
