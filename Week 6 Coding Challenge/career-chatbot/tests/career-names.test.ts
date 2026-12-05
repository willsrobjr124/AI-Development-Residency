// Checks that career names in AI replies are corrected to match the career cards.
// Run with: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { fixCareerNames } from '../lib/guardrails';

const titles = [
  'First-Line Supervisors of Retail Sales Workers',
  'Production, Planning, and Expediting Clerks',
  'Stockers and Order Fillers',
];

test('fixes the real typo from the live app', () => {
  const reply = 'Stickers and Order Fillers receive, store, and issue merchandise [S1].';
  const { text, fixed } = fixCareerNames(reply, titles);
  assert.equal(text, 'Stockers and Order Fillers receive, store, and issue merchandise [S1].');
  assert.deepEqual(fixed, ['Stickers and Order Fillers']);
});

test('leaves correct names alone, even in lowercase', () => {
  const reply = 'First-Line Supervisors of Retail Sales Workers lead teams. Many stockers and order fillers start here.';
  assert.deepEqual(fixCareerNames(reply, titles), { text: reply, fixed: [] });
});

test('treats singular and plural as correct', () => {
  const reply = 'You could work as a stocker and order filler.';
  assert.equal(fixCareerNames(reply, titles).fixed.length, 0);
});

test('fixes a typo inside a longer title', () => {
  const reply = 'Production, Planing, and Expediting Clerks coordinate work [S1].';
  assert.equal(fixCareerNames(reply, titles).text, 'Production, Planning, and Expediting Clerks coordinate work [S1].');
});

test('does not change different words that only look a little alike', () => {
  const reply = 'Stickers and other supplies are kept in order.';
  assert.deepEqual(fixCareerNames(reply, titles), { text: reply, fixed: [] });
});

test('skips one-word titles so normal words are never changed', () => {
  const reply = 'An electrician wires homes.';
  assert.deepEqual(fixCareerNames(reply, ['Electricians']), { text: reply, fixed: [] });
});

test('fixes every copy of a misspelled name', () => {
  const reply = 'Stickers and Order Fillers work fast. Stickers and Order Fillers also lift boxes.';
  const { text, fixed } = fixCareerNames(reply, titles);
  assert.equal(text, 'Stockers and Order Fillers work fast. Stockers and Order Fillers also lift boxes.');
  assert.equal(fixed.length, 2);
});
