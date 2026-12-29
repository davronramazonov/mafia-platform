import test from 'node:test';
import assert from 'node:assert/strict';
import { getFactionWinner, getUniqueVoteLeader, secureShuffle } from './game-engine.js';

test('secureShuffle preserves every item exactly once', () => {
  const source = ['DON', 'MAFIA', 'DOCTOR', 'CITIZEN', 'DETECTIVE'];
  const result = secureShuffle(source);
  assert.equal(result.length, source.length);
  assert.deepEqual([...result].sort(), [...source].sort());
  assert.deepEqual(source, ['DON', 'MAFIA', 'DOCTOR', 'CITIZEN', 'DETECTIVE']);
});

test('faction winner follows living player parity', () => {
  assert.equal(getFactionWinner([{ role: 'MAFIA', alive: false }, { role: 'CITIZEN', alive: true }]), 'CITIZENS');
  assert.equal(getFactionWinner([{ role: 'DON', alive: true }, { role: 'MAFIA', alive: true }, { role: 'CITIZEN', alive: true }]), 'MAFIA');
  assert.equal(getFactionWinner([{ role: 'MAFIA', alive: true }, { role: 'CITIZEN', alive: true }, { role: 'CITIZEN', alive: true }]), null);
});

test('vote leader is returned only when the highest vote is unique', () => {
  assert.equal(getUniqueVoteLeader(['p1', 'p2', 'p1']), 'p1');
  assert.equal(getUniqueVoteLeader(['p1', 'p2']), null);
  assert.equal(getUniqueVoteLeader([]), null);
});
