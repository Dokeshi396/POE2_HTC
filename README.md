# EXILE CRAFT

A focused browser workspace for planning Path of Exile 2 item crafts.

EXILE CRAFT is a personal-use adaptation of the open-source POE2 How To Craft project. The goal is to make the crafting workspace the first thing you see: choose an item base, define the modifiers and tiers you want, calculate viable crafting routes, and inspect the cost / success trade-off without navigating a public community website.

> **Project status:** development is in progress. The GitHub `develop` branch is the integration branch. The application has not yet been published as an EXILE CRAFT deployment.

## What the application builds on

The existing POE2 HTC codebase already provides:

- A TypeScript crafting engine with modifier-pool probability calculations.
- A route optimizer that produces cost / success trade-offs.
- A policy solver for expected-cost decisions from reachable item states.
- Planning from a blank base and planning from an item already in progress.
- Local workspace persistence and shareable craft URLs.
- Versioned game data and tests for the engine and optimizer.

The EXILE CRAFT workstream preserves these systems rather than implementing a second probability model. The product direction also defines future guided recommendations and a step-by-step craft-along workflow; those should not be treated as completed features until implemented and tested.

## Product priorities

1. Correct game data, modifier constraints, probability calculations, and explicit uncertainty.
2. A clear manual crafting workflow with useful validation before solving.
3. An optional guided workflow that recommends modifiers only when the build and item context support the recommendation.
4. A single shared target representation and the existing solver for manual and guided planning.
5. A compact, desktop-first interface that remains usable on mobile.
6. Local persistence and explicit share links without accounts or a backend database.

The app is intended primarily for one owner, with occasional use of shared craft links. A public app URL is not access control: anyone who knows it can open the application.

## Run locally

**Requirements:** Node.js 20+ and npm.

```bash
git clone https://github.com/Dokeshi396/POE2_HTC.git
cd POE2_HTC
npm ci
npm run dev
```

Vite prints the local development URL after the server starts.

## Verification

Run the same core checks locally:

```bash
npm run type-check
npm run type-check:engine
npm run type-check:optimizer
npm run lint
npm test -- --run
npm run build
npm run test:e2e
```

GitHub Actions runs the automated checks on pushes to the development and release branches. A successful build does not by itself validate game-data accuracy; changes to crafting rules and shipped data require their own evidence and regression tests.

## Deployment

The planned host is **Cloudflare Pages**. Deployment settings and the first-deployment verification checklist are documented in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

- Repository: `Dokeshi396/POE2_HTC`
- Integration branch: `develop`
- Production branch: `main`
- Build command: `npm run build`
- Build output: `dist`

Do not connect the production branch to an unverified preview or merge development changes into `main` until the checks and review are complete.

## Project documentation

- [Product direction](docs/PRODUCT_DIRECTION.md) — scope, priorities, and intended user workflows.
- [Implementation map](docs/IMPLEMENTATION_MAP.md) — existing modules and safe extension points.
- [Deployment](docs/DEPLOYMENT.md) — Cloudflare Pages setup, URL access, headers, and AGPL obligations.

## Upstream project and license

This work is based on [POE2 How To Craft](https://github.com/Dboire9/POE2_HTC), created by Dorian / Dboire9. The original project's engine, optimizer, data, and documentation remain the foundation of this fork. Preserve applicable upstream notices and attribution when modifying or redistributing the project.

Licensed under **GNU Affero General Public License v3.0 (AGPL-3.0)**. See [LICENSE](LICENSE). If a modified version is made available to users over a network, AGPL section 13 requires offering those users the Corresponding Source.

Path of Exile 2 is a trademark of Grinding Gear Games. EXILE CRAFT is a third-party, unofficial tool and is not affiliated with or endorsed by Grinding Gear Games.
