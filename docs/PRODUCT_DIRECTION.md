# Product direction: EXILE CRAFT

## Product type

EXILE CRAFT is a focused web application for planning and executing Path of Exile 2 item crafts. It is not a public-facing content website, a community portal, or a marketing landing page.

The primary experience is the crafting workspace. A user opens one URL and can immediately start choosing an item, setting target modifiers, calculating craft routes, or continuing an item already in progress.

The application is intended for one owner and a small number of friends. It should not require user accounts, profiles, a database, or collaborative editing.

## Non-negotiable product priorities

1. Correctness of game data, modifier constraints, probabilities, and craft recommendations.
2. A comfortable and understandable workflow that does not require the player to know every modifier in advance.
3. Fast access: open the app link and reach the crafting workspace immediately.
4. Clear explanations for recommendations, constraints, probabilities, uncertainty, and next actions.
5. Preserve the proven POE2 HTC engine and optimizer wherever their behaviour is correct and covered by tests.
6. Keep the application easy to deploy and maintain.

## Experience principles

- No marketing homepage, advertising, public user profiles, social feed, account registration, or unnecessary navigation.
- Open directly into the main crafting workspace. First-use help should be contextual and dismissible, not a blocking onboarding sequence.
- Desktop-first information density, while remaining fully usable on mobile and tablet.
- Keep the current item, target, route, and crafting progress visible without excessive page changes.
- Use consistent names and tooltips for PoE2-specific mechanics; do not hide important restrictions behind icons alone.
- Prefer inline validation and explanations before calculation rather than errors discovered only after pressing Calculate.
- Persist the user's local workspace between visits and support explicit share links for a craft.
- Optional install-to-desktop / home-screen support may be added later. Do not claim offline operation until caching and data freshness have been tested.

## Main workflows

### 1. Manual craft planning

The player selects a base and item level, searches the modifier pool, chooses tiers, and defines alternatives where any one of several modifiers is acceptable. The app validates item level, prefix/suffix slots, families, sources, runes, fractures, and other constraints before solving.

### 2. Guided and automatic target selection

The player describes what the item is meant to do, or selects a supported build context. The app proposes candidate modifiers and target combinations with explanations. The player can edit every suggestion. The resulting target must use the exact same representation and solver as the manual workflow.

### 3. Continue an existing item

The player imports or enters the item they currently hold, chooses what they still want, and receives a plan from the real current state.

### 4. Craft along

The app presents the next action, lets the player record the actual in-game result, and recalculates from the updated item. The app must distinguish an action it recommends from an action the player has confirmed as completed.

## Existing functionality to preserve

The current POE2 HTC code already contains substantial parts of the manual workflow:

- Base item and item-level selection.
- Modifier search, prefix/suffix separation, and per-mod tier selection.
- Target slots with alternatives (for example, accept either of two resistance modifiers).
- Slot, family, essence, desecrated-mod, fractured-mod, and rune-related constraints.
- Optional free slots, pinned targets, budget, and currency exclusions.
- Planning from a white base and planning from an item already owned.
- Exact step probabilities, Pareto route comparison, expected-cost policy solving, and budget alternatives.
- Workspace persistence and share links.

These features should be inspected and reused, not rebuilt in parallel.

## Architecture

- **Game data:** existing versioned patch data and refresh pipeline.
- **Crafting engine:** existing `packages/engine`; authority for game mechanics and probability calculations.
- **Optimizer:** existing `packages/optimizer`; route search and expected-cost policy.
- **Target builder:** one shared target representation created by manual selection or guided recommendations.
- **Recommendation layer:** separate, explainable ranking and compatibility logic. It must not duplicate probability calculations.
- **Craft-along UI:** user-confirmed item state passed to existing planning logic.
- **Workspace and sharing:** existing local persistence and URL codec; version the wire format when new fields change craft semantics.

## Hosting and access

The product should be deployed as a static single-page web application. Cloudflare Pages is the preferred initial host because the core engine runs in the browser and the repository already builds to `dist/` with Vite.

Initial deployment settings:

- Build command: `npm run build`.
- Build output directory: `dist`.
- Production branch: `main`.
- Preview deployments: branches and pull requests, especially `develop`.

The first usable release should use a direct app URL with no login. This is the lowest-friction setup for the owner and a few friends. A URL that is merely shared privately is not an access-control mechanism; if restricted entry is later required, enable Cloudflare Access with an email allowlist. Craft share links and application access control are separate concerns.

The core crafting experience must not depend on Vercel. The existing Vercel-only feedback endpoint is non-essential; either remove its optional UI from the app or port it to Cloudflare Pages Functions only if feedback becomes useful. No backend or database is required for core crafting.

## Delivery sequence

### Phase 0 — Development foundation
- Keep the upstream repository and `main` unchanged until changes are reviewed.
- Use `develop` for integration work.
- Document the code extension points and product boundaries.
- Enable CI verification on `develop` and pull requests.
- Connect Cloudflare Pages and publish a preview before any production release.

### Phase 1 — App experience
- Make the crafting workspace the immediate entry point.
- Remove public-site clutter and non-essential actions from the app shell.
- Improve first-use guidance around the existing Plan and Item workflows.
- Improve modifier search, filters, tier explanations, validation, and responsive layout without changing solver semantics.
- Add or update interaction, accessibility, and responsive-layout tests.

### Phase 2 — Recommendation MVP
- Start with a small, transparent set of well-defined build/item contexts.
- Recommend modifiers using explicit rules and current patch data.
- Explain the utility and trade-offs for every recommendation.
- Let the player edit the generated target.
- Test that generated targets produce the same plans as manually entered equivalent targets.

### Phase 3 — Craft-along
- Show one actionable step at a time.
- Capture the actual result after each in-game action.
- Recalculate from the resulting item state.
- Clearly separate recommended actions from actions already performed.

### Phase 4 — Quality and convenience
- Add a compact data/version status and clear stale-data warnings.
- Consider install-to-desktop / home-screen support after the core experience is stable.
- Add offline support only if patch data, market prices, updates, and Web Workers can be cached and invalidated safely.
- Consider access allowlisting only if direct-link access proves insufficient.

## Engineering and release rules

- Every change should be scoped and committed on a development branch.
- Run the repository's verification chain before merging: tests, type checks, lint, production build, and browser tests where available.
- Do not claim a change is verified unless CI or an equivalent local run confirms it.
- Do not change the shipped game patch or probability weights without traceable evidence.
- Keep AGPL-3.0 notices and provide access to the corresponding source for the network-served modified version.
- Treat patch data and market prices as versioned inputs, not timeless facts.
- Do not introduce a database, server-side solver, or account system without a demonstrated requirement.

## Working assumptions

- Working product name: EXILE CRAFT.
- Initial interface language: Russian; the codebase and data identifiers may remain English.
- Desktop is the primary interaction target; responsive mobile use is still required.
- One user owns the workspace. Friends can open shared app and craft URLs; real-time co-editing is out of scope.