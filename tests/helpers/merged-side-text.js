import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {CAMPAIGN_QUESTS} from '../../dist/game/site-master/campaign-catalog.js';

const fixture = JSON.parse(readFileSync(new URL('../fixtures/site-merged-side-titles.json', import.meta.url)));
const hash = rows => createHash('sha256').update(JSON.stringify(rows)).digest('hex');

function previousText(row) {
  if (row.kind !== 'side') return row;
  const {desc, ...prior} = row;
  assert(Object.hasOwn(fixture.previousTitles, row.id));
  prior.nameVi = fixture.previousTitles[row.id];
  return prior;
}

// Bind every field of all 330 rows to the regional source before projecting
// its two presentation fields for older full-catalog regression fixtures.
const sides = CAMPAIGN_QUESTS.filter(row => row.kind === 'side');
assert.equal(sides.length, 330);
assert.equal(hash(sides), fixture.approvedRowHash);
assert.equal(hash(sides.map(previousText)), fixture.priorRowHash);
export const beforeMergedSideText = rows => rows.map(previousText);
