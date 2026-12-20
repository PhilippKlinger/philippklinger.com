# philippklinger.com

Source of [philipp-klinger.com](https://philipp-klinger.com), the portfolio website of Philipp Klinger: a prerendered Angular site that shows how each project is built, tested, delivered and monitored.

[![CI](https://github.com/PhilippKlinger/philippklinger.com/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/PhilippKlinger/philippklinger.com/actions/workflows/ci.yml)
[![CodeQL](https://github.com/PhilippKlinger/philippklinger.com/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/PhilippKlinger/philippklinger.com/actions/workflows/codeql.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/PhilippKlinger/philippklinger.com/badge)](https://scorecard.dev/viewer/?uri=github.com/PhilippKlinger/philippklinger.com)
![Angular 22](https://img.shields.io/badge/angular-22-red.svg)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Live](https://img.shields.io/badge/live-philipp--klinger.com-informational)](https://philipp-klinger.com)

## Table of Contents

- [Overview](#overview)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [CI and security](#ci-and-security)
- [Related repositories](#related-repositories)
- [License](#license)

## Overview

- Every page is static HTML, prerendered at build time; there is no application server, no cookie and no third-party content
- Project pages show the state of code, checks, build, deployment and monitoring, read from public sources into a `status.json` and linked to the original
- The site has such a page for itself: [how this website is built](https://philipp-klinger.com/projekte/portfolio/)
- A missing source is shown as "not available" instead of a guessed state
- Rebuilt from scratch in 2026; the previous Angular 16 version is kept under the tag [`v1-legacy`](https://github.com/PhilippKlinger/philippklinger.com/tree/v1-legacy)

## Tech stack

- Angular 22 with standalone components and signals, zoneless, static output (`outputMode: "static"`)
- TypeScript 6.0, SCSS with design tokens, self-hosted fonts (Fira Code, Karla)
- Vitest for unit and component tests, Playwright with axe-core for end-to-end tests, Lighthouse CI
- GitHub Actions for CI, deployment and the status collector

## Getting started

Requires Node.js 24.

```bash
npm ci                           # install dependencies
npm start                        # dev server on http://localhost:4200
npm test                         # unit tests
npm run lint                     # ESLint
npm run build                    # static build, output in dist/philippklinger/browser
npx playwright install chromium  # once, before the first end-to-end run
npm run e2e                      # build and end-to-end tests
```

## CI and security

- **Quality gates:** Prettier, ESLint, unit tests, static build, size limit for the start bundle, `npm audit`, SBOM (CycloneDX)
- **End-to-end tests:** Playwright in four viewports against the static build, including accessibility checks with axe (WCAG 2.2 AA)
- **Lighthouse:** accessibility and SEO must reach 100, best practices 95
- **Secret scan** with gitleaks, **CodeQL** for TypeScript and the workflows
- **Deployment:** a merge goes to a preview first; the same files reach the live site only after a manual approval and green checks, followed by a smoke test
- **Signed build:** the files of every build are attested; check a downloaded file with `gh attestation verify <file> -R PhilippKlinger/philippklinger.com`

All checks are required before a merge. Report a vulnerability: [SECURITY.md](SECURITY.md).

## Related repositories

| Repository                                                                 | Role                                                      |
| -------------------------------------------------------------------------- | --------------------------------------------------------- |
| [videoflix-backend](https://github.com/PhilippKlinger/videoflix-backend)   | Django REST API of Videoflix, shown as a project          |
| [videoflix-frontend](https://github.com/PhilippKlinger/videoflix-frontend) | Angular app of Videoflix                                  |
| [videoflix-deploy](https://github.com/PhilippKlinger/videoflix-deploy)     | Production stack of Videoflix, source of the restore test |
| [vps-edge](https://github.com/PhilippKlinger/vps-edge)                     | Edge proxy of the VPS platform, shown as a project        |
| [vps-monitoring](https://github.com/PhilippKlinger/vps-monitoring)         | Uptime Kuma, source of the availability data              |
| [buildorder](https://github.com/PhilippKlinger/buildorder)                 | Claude Code plugin, shown as a project                    |
| [my-dso-blog](https://github.com/PhilippKlinger/my-dso-blog)               | Project reports linked from the start page                |

## License

Code: [MIT](LICENSE). The content of the site (texts, images, photos, logo) is excluded and stays © Philipp Klinger, all rights reserved, see [NOTICE](NOTICE).
