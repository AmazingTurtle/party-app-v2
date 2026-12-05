// Merges approved rows from nhie-candidates.tsv into the Never Have I Ever catalog.
//
// Ledger columns: decision, cid, tier, question, edit
//   decision: y (approve) or n (reject). Every row must be decided.
//   tier:     sixteen or naughty; change it to move an entry.
//   edit:     optional replacement text; used instead of question when set.
//
// Usage: node docs/content-review/merge-nhie-candidates.mjs [--dry-run]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ledgerPath = fileURLToPath(
  new URL('nhie-candidates.tsv', import.meta.url),
);
const catalogPath = fileURLToPath(
  new URL(
    '../../apps/web/src/app/games/never-have-i-ever/content.json',
    import.meta.url,
  ),
);
const dryRun = process.argv.includes('--dry-run');
const tiers = new Set(['sixteen', 'naughty']);
const prefix = /^Ich (hab|bin) noch nie /;

const normalize = (text) =>
  text
    .toLowerCase()
    .replace(/^ich (hab|habe|bin) noch nie /, '')
    .replace(/[^a-zäöüß0-9]+/g, ' ')
    .trim();

const [header, ...rows] = readFileSync(ledgerPath, 'utf8')
  .split('\n')
  .filter((line) => line.trim() !== '');

if (header !== 'decision\tcid\ttier\tquestion\tedit') {
  throw new Error(`Unexpected ledger header: ${header}`);
}

const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'));
const known = new Map(
  Object.values(catalog)
    .flat()
    .map(({ id, question }) => [normalize(question), id]),
);
const errors = [];
const approved = [];

for (const [index, row] of rows.entries()) {
  const [decision = '', cid, tier, question, edit = ''] = row.split('\t');
  const line = index + 2;

  if (decision === 'n') continue;
  if (decision !== 'y') {
    errors.push(`line ${line} ${cid}: decision must be y or n`);
    continue;
  }

  const text = (edit.trim() || question).trim();
  const key = normalize(text);

  if (!tiers.has(tier)) errors.push(`line ${line} ${cid}: bad tier "${tier}"`);
  if (!prefix.test(text)) {
    errors.push(`line ${line} ${cid}: must start with "Ich hab/bin noch nie"`);
  }
  if (known.has(key)) {
    errors.push(`line ${line} ${cid}: duplicates ${known.get(key)}`);
  }

  known.set(key, cid);
  approved.push({ tier, question: text });
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}

let nextId =
  Math.max(
    ...Object.values(catalog)
      .flat()
      .map(({ id }) => Number(id.replace(/\D/g, ''))),
  ) + 1;

for (const { tier, question } of approved) {
  catalog[tier].push({
    id: `nhie-${String(nextId++).padStart(4, '0')}`,
    question,
  });
}

const counts = Object.fromEntries(
  [...tiers].map((tier) => [
    tier,
    approved.filter((entry) => entry.tier === tier).length,
  ]),
);
console.log(
  `${dryRun ? 'Would add' : 'Added'} ${approved.length}:`,
  JSON.stringify(counts),
);

if (!dryRun) {
  writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
}
