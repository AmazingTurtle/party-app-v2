# Architecture

## Workspace Boundaries

- `apps/web` owns all current product behavior. It contains the Next.js App
  Router application, client interactions, route-local content, static assets,
  service worker, and tests.
- `packages/eslint-config` owns one shared flat ESLint configuration.
- `packages/tsconfig` owns the strict compiler baseline and the Next.js compiler
  extension.

There is one product consumer. UI and game logic remain app-local until another
real consumer or independently testable domain boundary justifies a package.

## Runtime

Next.js renders the app through the App Router. Browser interactions are client
components; layouts, metadata, manifests, static fallback pages, and route
coordination remain server-owned where possible.

The app shell uses `next-themes` to apply a light or dark root class before
hydration. The server markup ships `dark` as the fallback class. Without a
stored choice, the theme follows live `prefers-color-scheme` changes; the
toggle stores an explicit light or dark choice. The toggle wraps the theme
update in a view transition and commits it with `flushSync`, so the new root
snapshot already carries the new class; it animates that snapshot's
`clip-path` from the click point. The root
`<html>` class belongs to the theme provider alone; `next/font` variables
(Inter body, Unbounded display) live on `<body>`, where the font tokens
resolve. Route transitions animate a dedicated tint token that colors the
ambient background layers rather than replacing the canvas.

Styling is plain CSS under `src/styles`, imported once from the root layout in
cascade order. `foundation.css` owns the light and dark tokens and ambient
background. `shell.css`, `primitives.css` (buttons, prompt cards, chips), and
`surfaces.css` own shared building blocks. `game-identity.css` owns the per-game
`[data-game]` neon tokens, which `game-stage.css`, `launcher/`, and route-owned
files under `games/` consume. Route-owned style files style only their own
game. Custom tokens avoid Tailwind theme namespaces so unlayered values do not
override Tailwind utilities.

One app-local typed game catalog owns launcher routes, display names,
descriptions, Lucide icons, and appearance identities. The shared site shell
owns the single wordmark, footer, and floating appearance control. Game routes
compose a shared stage while retaining route-local interaction state and prompt
catalogs.

Serwist integrates with Turbopack. The typed service-worker source is compiled
into ignored output, and the `/serwist/[path]` handler serves the generated
worker. `/~offline` is the document fallback. The install manifest contains the
app shell but excludes cards and audio. A client-side warmer requests those
optional assets through Serwist after load and browser idle time, four at a
time. It defers on Data Saver, `slow-2g`, and `2g` connections.

## State and Content

Games own visible interaction state locally. There is no backend, database,
account, shared store, or restorable game session. The only persisted game
state is versioned random-pool draw history in tab-scoped `sessionStorage`.
Stored values remain untrusted until validated. Missing, malformed, or
unavailable storage starts a fresh in-memory cycle.

Prompt content is imported from route-local JSON. The standard 52-card deck,
asset URLs, and German card labels have one typed app-local owner. A pure
game-domain random pool copies the source catalog, keys entries explicitly,
shuffles unseen entries, returns every key once per cycle, avoids a repeat at
the cycle boundary, and never mutates imported content. Separate browser
adapters persist each prompt category and card game independently. The
route-local Ich hab noch nie drawer picks a category by relative weight, then
picks an unseen card uniformly within it. Its stable card IDs live in the
catalog, and it reuses the versioned session-history adapter. Its mix lives
in a native modal `<dialog>`; the draft mix never leaves the mounted game.

## Verification

Vitest covers deterministic logic and component integration. Playwright covers
public routes, representative interaction, install metadata, worker
registration, and offline behavior. Turborepo orchestrates package gates; it
does not own product rules.
