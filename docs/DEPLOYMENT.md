# Deployment — EXILE CRAFT

EXILE CRAFT is a static browser application. The crafting engine and optimizer run client-side; no application database or user-account service is required.

## Cloudflare Pages

Create a Pages project and connect the GitHub repository `Dokeshi396/POE2_HTC`.

Use these build settings:

| Setting | Value |
|---|---|
| Framework preset | Vite |
| Production branch | `main` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` |

Keep dependency installation at the platform default (`npm install`) or use `npm ci` if the build environment supports the lockfile and the repository's `.npmrc`.

## Preview and production

- `main` is the production branch.
- `develop` is the integration branch and should receive a preview deployment.
- Pull requests should receive preview deployments where the Pages/GitHub integration supports them.
- Never merge unverified crafting-engine, game-data, or probability changes into `main`.

## URLs and access

The app URL and a craft share URL have different purposes:

- The app URL opens the application.
- A craft share URL opens a particular workspace encoded by the existing workspace codec.

The first version does not require user accounts or an authentication database. Anyone who knows a public Pages URL can open it. This is intentional for the owner's low-friction, personal use. If the owner later wants actual access restriction, configure Cloudflare Access separately; a secret or unlisted URL is not access control.

## Static headers

`public/_headers` is copied into the build output by Vite. It carries the security and caching headers previously configured in `vercel.json` for the static app. Verify the deployed response headers after the first preview deployment, especially the Content Security Policy and immutable caching for hashed `/static/*` assets.

## Vercel-specific feedback endpoint

The original project has one Vercel-specific server function at `api/feedback.ts`, used only by the optional rating / report / suggestion UI. The streamlined EXILE CRAFT app shell does not render those controls. The core crafting workflows do not call this endpoint.

Do not configure Vercel or add a server backend solely for crafting. If feedback controls are ever reintroduced, either port that optional endpoint to a supported Cloudflare Pages Function or choose another explicit provider-neutral implementation.

## AGPL-3.0 source availability

This project is based on POE2 HTC and retains its AGPL-3.0 licensing. Keep license and attribution notices. A network-served modified version must offer remote users access to its corresponding source as required by AGPL-3.0 section 13. Keep the GitHub source repository reachable from the app.