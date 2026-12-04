# Product

## Purpose

The Party App is a German-language browser collection of lightweight group
party and drinking games. It is designed for quick use on a shared phone.

## Published Routes

- `/` lists available games.
- `/imprint` contains provider and contact information.
- `/privacy` explains hosting and local browser data processing.
- `/games/never-have-i-ever`
- `/games/truth-or-dare`
- `/games/big-kings-cup`
- `/games/gigalo`
- `/games/bus-driver`
- `/games/five-seconds`
- `/games/wer-wuerde-eher`
- `/games` redirects to `/`.
- Unknown `/games/<name>` routes show a stable unavailable-game message.

Gigalo is unavailable and therefore hidden from the home page. Its direct route
remains available as an explanatory page.

## Appearance

A single floating button switches between light and dark. Until the first
switch, the page follows the browser or operating-system color preference,
with dark as the fallback when no preference can be applied. A switch persists
in local browser storage. The new theme is revealed as a fading circle that
grows from the click point in about 300 ms; reduced-motion preferences and
browsers without view transitions switch instantly.

The visual identity is "Neon Nightclub". Dark is the signature theme: a deep
violet night canvas with slowly drifting ambient light, glass surfaces, a
magenta-violet-cyan brand gradient, and neon glows. Light is a "daylight pop"
variant of the same system with pastel ambience and colored soft shadows.
Headings use a bold display font; body text uses Inter.

Each game has one neon identity (an accent, a gradient partner, a glow, and a
readable on-accent text color). It colors the launcher card, the stage aura,
controls, progress, borders, and the route tint. Text meets WCAG AA contrast in
both themes, and glow or color never carries meaning alone. Ambient and
entrance motion is decorative and stops under reduced-motion preferences.

The launcher presents the six available games in a responsive grid. Shared
navigation, legal links, and appearance controls remain available on every
route without covering game controls.

## Content Ownership

Route-local `content.json` files own game prompts and explanations. The shared
standard playing-card domain owns the deck, card asset paths, and labels.
Prompt collections must not contain case-insensitive exact duplicates; the
first occurrence owns the retained wording. Other technical work must not
silently rewrite, deduplicate, normalize, or moderate published content.

## Quick Play

Ich hab noch nie opens with the Lame deck. Mix anpassen opens a modal with
presets and relative sliders for Lame, 16+, and Fucking naughty · 18+. A
preset applies at once; slider changes apply with Mix anwenden, and closing
the modal otherwise discards them. A weight of zero excludes a category. All
categories, including the adult one, apply without an extra confirmation.
Settings are not persisted. A category that runs out waits until the other
enabled categories also run out.

5 Sekunden uses short prompts that call for three answers. In Wer würde eher?,
one person reads a card aloud, then everyone points at their choice after a
silent countdown. The game needs no names, scores, or alcohol.

## Random Content

Every playable prompt pool and card deck returns each item once before
reshuffling. Draw history survives navigation and reloads within the current
browser-tab session. Each game and each Wahrheit/Pflicht category has an
independent cycle. The categorized Ich hab noch nie cycle draws only from
unseen cards in enabled categories and resets only those categories when
exhausted. Visible prompts, card rounds, timers, and animations do not
resume after reload.

## PWA Behavior

- The application is installable through its web manifest.
- The app shell is cached during service-worker installation.
- Cards and audio warm silently after load on normal connections. Data Saver,
  `slow-2g`, and `2g` connections defer that optional work.
- Visited app routes remain available offline.
- An uncached document request falls back to the German `/~offline` page.
- Audio is progressive enhancement. Rejected browser playback must not block a game.

## Compatibility

Public routes, canonical metadata for `https://new.thepartyapp.xyz/`, legal copy,
game content, static media paths, and offline behavior are compatibility
contracts.
