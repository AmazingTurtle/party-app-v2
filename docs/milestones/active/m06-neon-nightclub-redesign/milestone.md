# Milestone M06: Neon Nightclub Redesign

Status: Active

## Goal

Replace the restrained M03 dashboard look with a bold, dark-first "Neon
Nightclub" visual identity across the whole product, while keeping every route,
content catalog, mechanic, and offline behavior intact.

## Summary

- One token-driven neon visual system: deep night canvas, per-game neon accents
  with glows, gradient display typography, and purposeful motion.
- The operator chose the direction (Neon Nightclub) and the scope (complete
  product) on 2026-12-04. This supersedes the M03 rule that route tints stay
  subtle and the canvas stays neutral.

## Locked Decisions

- Dark is the signature theme. Light remains a supported, fully legible
  "daylight pop" variant of the same system.
- Operator follow-up on 2026-12-04: the theme popover and its System option
  are replaced by one bottom-right light/dark toggle. Without a stored choice
  the system preference applies, with dark as the fallback. Switching reveals
  the new theme as a fading circle growing from the click (about 300 ms) via
  the View Transition API. The `theme` storage key is unchanged.
- Operator follow-up on 2026-12-04: Mix anpassen becomes a modal dialog, and
  the per-visit 18+ confirmation is removed. This supersedes the M05 locked
  decision to confirm adult-group consent on each visit.
- Each game keeps one accent identity, now a saturated neon hue with a second
  gradient stop and a glow token. Game color may tint the stage background and
  launcher card surfaces, not only icons and controls.
- The wordmark asset, install icons, playing-card images, and audio stay
  unchanged. CSS filters or glows around the wordmark are allowed.
- Inter stays the body font. One display font MAY be added through
  `next/font/google` (built into Next.js, no new npm dependency) for headings.
- Lucide remains the only icon set. No new npm dependencies.
- Text meets WCAG AA contrast (4.5:1 body, 3:1 large text and UI boundaries)
  in both themes. Glow and gradient never carry meaning alone.
- All motion respects `prefers-reduced-motion`. Ambient animation is
  decorative, uses transform/opacity, and never blocks input.
- Game prompts, launcher descriptions, legal body copy, routes, metadata
  (except `themeColor` values), game mechanics, accessible names asserted by
  tests, persistence, and PWA behavior remain unchanged.
- Uncommitted M05 work in the worktree is an input and must not be reverted.

## Scope

- Design tokens, app shell, header, footer, theme popover, route tint
- Launcher
- Shared game stage, buttons, and controls
- All playable game UIs: Ich hab noch nie (including mix controls), Wahrheit
  oder Pflicht, Big Kings Cup, Bus Fahrer, 5 Sekunden, Wer würde eher?
- Legal, offline, unknown-game, and Gigalo presentation
- Visual baselines, product and architecture documents

## Non-Goals

- Content, copy, mechanics, persistence, routes, or PWA changes
- New packages, dependencies, or a generic UI library
- Wordmark, app icon, playing-card, or audio asset redesign

## Interfaces

- Per-game styles move out of `game-stage.css` into `src/styles/games/*.css`.
  All style files stay imported once from the root layout.
- `viewport.themeColor` values change to the new canvas colors.
- No public route, persisted value, or service-worker contract changes.

## Gate A: Foundation

- [x] Neon tokens for both themes, shell, header, footer, theme popover, and
      route tint.

## Gate B: Launcher and Stage

- [x] Launcher hero and game cards with neon identities and all states.
- [x] Shared stage frame and button system.

## Gate C: Games and Status Pages

- [x] Every playable game UI and every status or legal page uses the system.

## Gate D: Documentation and Regression Coverage

- [x] Product and architecture documents describe the new appearance rules.
- [x] Visual baselines regenerated and reviewed.

## Testing and Validation

- [x] Workspace lint, typecheck, unit tests, and production build
- [ ] `yarn test:e2e` (Chromium). All 15 browser tests pass with
      `playwright test --workers=4`. With the default worker count, the three
      visual tests time out in the agent container, which grants 2 CPUs while
      reporting 32. Rerun the default command on a normal machine.
- [x] Screenshot review of every route in light and dark, desktop and mobile
- [ ] Group playtest on one phone

## Assumptions

- Chromium is the only browser and visual-regression target.
- Pre-existing failures recorded in M05 (root Markdown format check on the M03
  milestone, Kings Cup mobile positioning assertion, and missing baseline) are
  not caused by this milestone and are reported separately.

## Outcome

<Fill when closing.>
