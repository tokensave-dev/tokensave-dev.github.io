# TokenSave Website

The official website and documentation repository for [TokenSave](https://tokensave.dev/), an open-source code intelligence and context optimization tool for AI coding agents.

## Overview

This repository will provide a unified entry point to the TokenSave ecosystem, bringing together product information, technical documentation, benchmarks, announcements, release notes and community resources under a single domain, build and deployment.

**Status:** In development. The existing production website remains live while the unified replacement is being prepared. Follow the [website implementation roadmap](https://github.com/tokensave-dev/tokensave-website/issues/1) for progress.

## Planned technology stack

- [Astro](https://astro.build/) — website pages and shared components.
- [Starlight](https://starlight.astro.build/) — integrated technical documentation and navigation.
- Markdown and MDX — documentation and editorial content.
- GitHub Actions — automated validation, builds and deployment.

## Website structure

| Route | Purpose |
| --- | --- |
| `/` | Product overview, benefits and quick start |
| `/docs/` | Installation, configuration, CLI, MCP, agent integrations and troubleshooting |
| `/benchmarks/` | Reproducible benchmarks and methodology |
| `/vs` | Comparisons with alternative tools |
| `/blog/` | Announcements and technical articles |
| `/changelog/` | Release notes and GitHub release links |
| `/community/` | Support, contribution and community resources |

Routes are proposed. Existing public URLs will be preserved or redirected to equivalent content.

## TokenSave ecosystem

| Repository | Responsibility |
| --- | --- |
| [TokenSave](https://github.com/aovestdipaperino/tokensave) | Main CLI and MCP server |
| [tokensave-core](https://github.com/tokensave-dev/tokensave-core) | Shared Rust engine |
| [tokensave-plugins](https://github.com/tokensave-dev/tokensave-plugins) | Official agent plugins and integrations |
| [tokensave-website](https://github.com/tokensave-dev/tokensave-website) | Official website and public documentation |
| [tokensave-cloud](https://github.com/aovestdipaperino/tokensave-cloud) | Existing website migration source and telemetry backend |
| [.github](https://github.com/tokensave-dev/.github) | Organization-wide governance and coordination |

## Development

The Astro/Starlight project has not yet been initialized. Runtime requirements, dependency installation, local development, build and preview commands will be documented here once the toolchain is established.

## Migration and deployment

The existing website in `tokensave-cloud` is the migration baseline. Its branding, comparison pages, installation guidance and public token-saving statistics should be preserved and validated. The telemetry backend, storage and secrets remain in `tokensave-cloud`.

The unified website will use a single production deployment at **https://tokensave.dev/**. Production cutover will take place only after staging validation, legacy URL checks and rollback preparation.

## Contributing

Contributions to documentation, accessibility, website design, examples and benchmarks are welcome.

- Open an [issue](https://github.com/tokensave-dev/tokensave-website/issues) to report a problem or propose an improvement.
- Coordinate major changes with the [implementation roadmap](https://github.com/tokensave-dev/tokensave-website/issues/1).
- Keep documentation accurate, distinguish stable from beta features and preserve existing links.
- Support performance claims with reproducible evidence and cite relevant sources.

## License

The website's licensing will be finalized during repository initialization. Imported source code and assets must retain their applicable licenses, copyright notices and attribution, including existing MIT/Apache-2.0 notices where applicable.

---

Maintained by the [TokenSave community](https://github.com/tokensave-dev).
