# Milestone M05: Better Party Rounds

Status: Active

## Goal

Give groups better prompts, control over intensity, and a simultaneous-vote game.

## Locked Decisions

- Review every original Ich hab noch nie prompt, recording its decision, scenario, and category where applicable. Merge equivalent stories across batches. Aim for 55/30/15 without keeping filler.
- Ship Lame, 16+, and Fucking naughty · 18+. Start at 100/0/0; offer presets 70/30/0 and 55/30/15 plus relative sliders. Confirm adult-group consent each visit. Zero excludes a category.
- Keep stable card IDs and tab-scoped history. Draw only unseen enabled cards until all enabled cards are exhausted. Retain history on settings changes and keep disabled groups' history when refreshing the enabled cycle.
- Refresh 5 Sekunden with 120 distinct three-answer prompts; leave its timer and controls alone.
- Add Wer würde eher? with 80 distinct cards, a silent countdown, optional skips, and no player data or scores.
- Preserve existing routes, legal copy, unrelated decks, and offline behavior. No dependencies or backend changes.

## Interfaces

- `/games/wer-wuerde-eher` and a corresponding launcher entry.
- Route-local prompt catalogs; versioned tab-scoped draw history keyed by stable prompt ID for categorized cards.

## Editorial Ledger

The four `review-*.tsv` files record the final decision for each 1-based row in
`apps/web/src/app/games/never-have-i-ever/content.json` at `634a0dc`. Each row
records the source number, decision, category, scenario, retained source number
for a merge, and replacement text for an edit. A hyphen means not applicable.
The `cross-*.tsv` files record candidate source/retained row pairs reviewed during
reconciliation. The final review files resolve each merge to a published card.

## Gates

- [x] Reconcile the full editorial ledger and publish the reviewed mix.
- [x] Refresh 5 Sekunden and add Wer würde eher?.
- [x] Update owning product and architecture documents.

## Validation

- [x] Verify every source row, merge target, published ID, and category against the ledger.
- [x] Workspace lint, typecheck, 57 unit tests, and production build.
- [x] Chromium tests for new play flows, keyboard controls, reload, offline play, and the launcher; 13 in-scope browser tests pass.
- [ ] Root lint: the existing M03 milestone Markdown fails the formatter check.
- [ ] Full browser suite: the unrelated Kings Cup mobile positioning assertion fails and its screenshot baseline is missing.
- [ ] Group playtest on one phone.

## Outcome

Reviewed all 3,086 source prompts and retained 1,822 (1,493 unchanged and 329
edited). Merged 669 and dropped 595. The released decks contain 978 Lame, 730
16+, and 114 Fucking naughty prompts. The editorial split is about 54/40/6, not
55/30/15; the adult preset still starts at the agreed weights. No prompts were
added to fill an editorial quota.
