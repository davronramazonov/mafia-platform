import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildExpertRoleAllocation,
  getDefaultMafiaCount,
  getSheriffIntel,
  resolveExpertVote,
  spendSheriffBullet,
} from './expert-mode.js';

test('expert role allocation always matches the selected player count', () => {
  for (let playerCount = 6; playerCount <= 20; playerCount += 1) {
    const allocation = buildExpertRoleAllocation({
      playerCount,
      sheriffBullets: 3,
      bullyVoteImmunity: true,
      sheriffSeesDetectiveTarget: true,
    });
    assert.equal(Object.values(allocation).reduce((sum, count) => sum + count, 0), playerCount);
    assert.equal(allocation.DOCTOR, 1);
    assert.equal(allocation.DETECTIVE, 1);
    assert.equal(allocation.SHERIFF, 1);
    assert.equal(allocation.BULLY, 1);
  }
});

test('default mafia counts follow the published room-size rules', () => {
  assert.deepEqual([6, 8, 9, 11, 12, 13, 16, 17, 19, 20].map(getDefaultMafiaCount), [1, 1, 2, 2, 3, 4, 4, 5, 5, 5]);
  assert.equal(buildExpertRoleAllocation({ playerCount: 20, mafiaCount: 6, sheriffBullets: 3, bullyVoteImmunity: true, sheriffSeesDetectiveTarget: true }).MAFIA, 5);
});

test('invalid player and mafia counts are rejected', () => {
  assert.throws(() => getDefaultMafiaCount(5), RangeError);
  assert.throws(() => buildExpertRoleAllocation({ playerCount: 20, mafiaCount: 7, sheriffBullets: 3, bullyVoteImmunity: true, sheriffSeesDetectiveTarget: true }), RangeError);
  assert.throws(() => buildExpertRoleAllocation({ playerCount: 12, mafiaCount: 3, sheriffBullets: 4, bullyVoteImmunity: true, sheriffSeesDetectiveTarget: true }), RangeError);
});

test('Bully immunity is consumed once and then the player can be eliminated', () => {
  const settings = { bullyVoteImmunity: true };
  assert.deepEqual(resolveExpertVote('p1', 'BULLY', true, settings), { eliminatedPlayerId: null, bullyImmunityUsed: true, reason: 'BULLY_IMMUNITY' });
  assert.deepEqual(resolveExpertVote('p1', 'BULLY', false, settings), { eliminatedPlayerId: 'p1', bullyImmunityUsed: false, reason: 'ELIMINATED' });
});

test('Sheriff sees only the Detective target when the rule is enabled', () => {
  assert.deepEqual(getSheriffIntel({ detectiveId: 'd1', targetId: 'p2', result: 'MAFIA' }, { sheriffSeesDetectiveTarget: true }), { checkedPlayerId: 'p2' });
  assert.equal(getSheriffIntel({ detectiveId: 'd1', targetId: 'p2', result: 'MAFIA' }, { sheriffSeesDetectiveTarget: false }), null);
});

test('Sheriff bullet count cannot become negative', () => {
  assert.equal(spendSheriffBullet(3), 2);
  assert.equal(spendSheriffBullet(1), 0);
  assert.throws(() => spendSheriffBullet(0), /no bullets/i);
});
