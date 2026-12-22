# Implementation map

This document maps product work to existing POE2 HTC modules. It is an implementation aid, not a claim that the planned UX features already exist.

## Existing target-building flow

| Concern | Existing location | Reuse / extension |
|---|---|---|
| App shell | `src/App.tsx`, `index.html` | **Implemented:** workspace-first shell, EXILE CRAFT title, Russian document metadata and a crawler fallback; public community / promotional controls removed. The guide can open without unmounting `EngineLab`. Verify headers and behaviour on a real Cloudflare preview. |
| Plan tab orchestration | `src/features/engine/EngineLab.tsx` | Add guided entry points here only after the flow is designed; keep the long-lived `useLabCraft` state mounted. |
| Base, item level, budget, picker | `src/features/engine/LabSetup.tsx` | Improve visual hierarchy and explanations; avoid moving solver state into the component. |
| Modifier candidate rows | `src/features/engine/ModColumn.tsx` | Reuse tier selectors and add controls; add filters only with tests. |
| Candidate and slot state | `src/features/engine/useLabCraft.ts` | Existing `addTarget`, `startAlternative`, and `patchTarget` operations already create the solver target list. |
| Target rendering and editing | `src/features/engine/LabTargets.tsx` | Reuse for the editable target summary; add clearer labels only when backed by actual solver semantics. |
| Slot grouping and compatibility | `src/lib/targetSlots.ts` | Authoritative app-side rules for alternatives, slot counts, and add-block reasons. Reuse rather than duplicate. |
| Shared target type | `src/lib/engineTypes.ts` | `TargetInput` and `CraftGoal` are the shared target representation. |
| Persistence and share URLs | `src/lib/workspace.ts` | Extend the workspace codec only when new persistent fields are introduced; bump the wire format when new fields change craft semantics. |
| Probability and craft rules | `packages/engine` | Keep as the authority for game mechanics and probability calculations. |
| Route and expected-cost optimization | `packages/optimizer` | Reuse the Pareto planner and Markov policy solver. Recommendation code must not calculate craft probabilities separately. |

## Recommended extension boundaries

### Automatic recommendations

Build a new recommendation layer outside `packages/engine` and `packages/optimizer`. It should accept an explicit build/item context and current patch data, then return ranked candidate modifiers with a human-readable rationale and evidence tags. It should use existing compatibility helpers and return ordinary `TargetInput` / `CraftGoal` values for the existing planner.

Keep scoring separate from probability. A recommendation score is a usefulness heuristic, not the chance to roll a modifier and not a promise that the item is optimal for every character.

### Manual builder improvements

Enhance the existing `LabSetup` and `LabTargets` flow instead of creating another independent builder. Potential UX work includes clearer groups for prefixes and suffixes, improved modifier filters, better tier explanations, visible reasons when a candidate is incompatible, and a summary of required versus alternative choices.

Before adding a new concept such as optional or forbidden modifiers, inspect the solve request and optimizer semantics. Do not silently reinterpret current targets or change workspace links.

### Craft-along

Inspect the existing `CraftAlong` feature, `craftAlong` state helpers, item import/parser, and from-item solver before implementing new state. Prefer representing each observed in-game result as an actual current item, then ask the existing from-item solver for the next move.

## Important integration notes

- `useLabCraft` is the state boundary for the Plan tab; `EngineLab` keeps it mounted while tabs change.
- `TargetInput` alternatives share a slot identifier; they are not multiple modifiers that must all land.
- Slot caps apply to slots, not the number of alternative candidates.
- The existing workspace URL format intentionally refuses unknown versions when semantics might otherwise be lost.
- The original project includes only one server function, `api/feedback.ts`, used by optional rating / suggestion UI. The core crafting engine runs in the browser. The feedback endpoint is non-essential and can be removed or ported only if still needed.
- Initial use is single-user. Local workspace persistence and shareable plan URLs are sufficient; do not build authentication, profiles, server storage, or real-time collaboration.
- A public app URL is acceptable initially. Sharing the app URL and sharing a specific craft plan are separate features. Add email allowlisting only if actual misuse becomes a concern.
- Cloudflare Pages can host the Vite static build directly. Current build settings: `npm run build`, output directory `dist`, production branch `main`; other branches can receive preview deployments.
- The project is AGPL-3.0. Preserve license and attribution notices and make the modified corresponding source available to remote users as required by the license.

## Implementation status and next order

1. **Done:** establish the `develop` integration branch, draft PR, and automated CI workflow.
2. **Done:** replace the public-facing shell with the EXILE CRAFT workspace-first shell and remove unrelated promotional controls.
3. **In progress:** establish a Cloudflare Pages preview and verify the deployed security / cache headers and browser behaviour. Production remains on `main`; do not merge without explicit owner approval.
4. **Next:** improve first-use guidance for the existing manual flow without altering solver behaviour.
5. **Later:** implement a small explainable recommendation MVP for limited, well-defined item/build contexts.
6. **Later:** test that generated targets produce the same plans as manually entered equivalent targets.
7. **Later:** add craft-along improvements only after auditing the existing implementation.

## Validation requirements

Every behavioural change should have focused component or unit tests. Run the existing verification chain (`npm run type-check`, `npm run type-check:engine`, `npm run type-check:optimizer`, `npm run lint`, `npm test -- --run`, `npm run build`, and `npm run test:e2e`) before calling a change complete. If GitHub Actions is unavailable or disabled, state that clearly and do not claim remote CI passed.