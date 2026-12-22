# Product direction: personal PoE2 crafting assistant

## Purpose

Build a more approachable Path of Exile 2 crafting assistant for one owner and a small invited group of friends. The project is based on the owner's fork of POE2 How To Craft (POE2 HTC).

The goal is not to replace the proven crafting mathematics. The goal is to make it easier to decide what item to craft, define the desired result, understand the available routes, and follow a plan while crafting.

## Product principles

1. Preserve the existing solver. Reuse the POE2 HTC engine and optimizer wherever their behaviour is correct and covered by tests. Do not fork or duplicate probability logic without a demonstrated need.
2. One target model, two ways to create it. Automatic recommendations and manual selection must produce the same target representation and use the same solver.
3. Explain recommendations. Every recommended modifier or combination should explain which build requirement it serves. Do not label a modifier universally best.
4. Be honest about certainty. Distinguish exact game-data calculations from measured assumptions, estimates, unsupported mechanics, and incomplete searches.
5. Keep the first version simple to operate. Prefer a static client-side app, local workspace persistence, shareable URLs, and protected hosting. Do not add a user database or collaborative editing unless a real need appears.
6. Protect the stable version. Develop and validate on develop; reserve main for the deployable version.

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

## Main product gaps

### 1. Guided target creation

The current modifier picker is powerful but assumes the player already knows what they want. Add a guided start that helps a player describe the purpose of the item before presenting technical modifier choices.

Possible contexts include skill or build archetype, damage mechanic and damage type, defensive priorities, required attributes or resistances, budget, and current progression.

The first version should use explicit player choices and transparent rules. Avoid pretending that the app can evaluate a whole build from incomplete information.

### 2. Automatic modifier recommendations

Create a recommendation layer that proposes candidate modifiers and target combinations based on the selected context.

Recommendations must be grounded in current patch data; respect item base, item level, slot limits, and modifier compatibility; explain the reason for each suggestion; show trade-offs; allow the player to edit every selection; and never silently replace an explicit requirement.

### 3. Improved manual builder

Keep full manual control and make it easier to use: search and filter modifiers; choose exact tiers or a minimum acceptable tier; add alternatives to a target slot; mark required, optional, and forbidden modifiers; reorder priorities; see compatibility warnings before computing; and keep the chosen target editable after recommendations.

### 4. Craft-along workflow

After a route is selected, provide a guided step-by-step view. Let the player record the actual result of each in-game action and recalculate from the current item state. Reuse the existing from-item solver where possible.

## Proposed architecture

- Game data: existing versioned patch data and refresh pipeline.
- Crafting engine: existing packages/engine; authoritative rules and probability calculations.
- Optimizer: existing packages/optimizer; route search and expected-cost policy.
- Target builder: shared target representation created from manual or guided input.
- Recommendation layer: separate, explainable ranking and compatibility logic. It must not duplicate probability calculations.
- Craft-along UI: user-confirmed item state passed to existing planning logic.
- Workspace and sharing: extend the existing workspace codec only when new persistent fields are introduced; version the URL format when semantics change.

## Delivery sequence

### Phase 0 — Repository and deployment foundation
- Keep the original main unchanged.
- Use develop for integration work.
- Add product documentation and identify the existing extension points.
- Configure preview and production deployments only after the hosting account is connected.

### Phase 1 — UX foundation
- Establish the intended navigation and terminology.
- Improve first-use guidance around the existing Plan and Item workflows.
- Make the manual target builder easier to understand without changing solver semantics.
- Add or update interaction, accessibility, and responsive-layout tests.

### Phase 2 — Recommendation MVP
- Start with a small, transparent set of build contexts.
- Recommend modifiers using explicit rules and current item data.
- Let the player edit the generated target.
- Test recommendations against representative item bases and patch data.

### Phase 3 — Craft-along
- Show one actionable step at a time.
- Capture the actual result after each in-game action.
- Recalculate from the resulting item state.
- Clearly separate recommended actions from actions already performed.

### Phase 4 — Private sharing and release
- Enable preview deployments from develop.
- Protect the production site for the owner and invited friends.
- Publish from main after verification.
- Keep shareable craft links separate from site access control.

## Engineering and release rules

- Every change should be scoped and committed on a development branch.
- Run the repository's verification chain before merging: tests, type checks, lint, production build, and browser tests where available.
- Do not claim a change is verified unless CI or an equivalent local run confirms it.
- Do not change the shipped game patch or probability weights without traceable evidence.
- Keep AGPL-3.0 notices and provide access to the corresponding source for the network-served modified version.
- Treat the current patch data and all market prices as versioned inputs, not timeless facts.

## Open product decisions

- Confirm the final product name and visual identity before changing all branding.
- Start with Russian UI wording; consider English as a later locale if useful to invited friends.
- Choose and connect the hosting provider before configuring production publishing.
- Decide later whether recommendation contexts should begin with a small curated set of archetypes or allow fully custom build profiles.