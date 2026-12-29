/**
 * Mafia Platform — Expert mode rules.
 * Pure functions only; safe to use from API and game engine.
 */
export type ExpertRole =
  | 'MAFIA'
  | 'DON'
  | 'DOCTOR'
  | 'DETECTIVE'
  | 'SHERIFF'
  | 'BULLY'
  | 'CITIZEN';

export type ExpertSettings = {
  playerCount: number;
  mafiaCount?: number;
  sheriffBullets: number;
  bullyVoteImmunity: boolean;
  sheriffSeesDetectiveTarget: boolean;
};

export type RoleAllocation = Record<ExpertRole, number>;

export const DEFAULT_EXPERT_SETTINGS: Omit<ExpertSettings, 'playerCount'> = {
  sheriffBullets: 3,
  bullyVoteImmunity: true,
  sheriffSeesDetectiveTarget: true,
};

/**
 * Defaults matching the agreed lobby examples:
 * 12 players -> 3 mafia, 16 -> 4, 20 -> 5.
 * 20-player rooms may explicitly choose 6 mafia.
 */
export function getDefaultMafiaCount(playerCount: number): number {
  if (!Number.isInteger(playerCount) || playerCount < 6 || playerCount > 20) {
    throw new RangeError('Expert mode supports 6–20 players.');
  }
  if (playerCount <= 8) return 1;
  if (playerCount <= 11) return 2;
  if (playerCount <= 12) return 3;
  if (playerCount <= 16) return 4;
  if (playerCount <= 19) return 5;
  return 5;
}

export function validateExpertSettings(settings: ExpertSettings): void {
  const { playerCount, mafiaCount, sheriffBullets } = settings;
  const mafia = mafiaCount ?? getDefaultMafiaCount(playerCount);
  if (!Number.isInteger(playerCount) || playerCount < 6 || playerCount > 20) {
    throw new RangeError('Expert mode supports 6–20 players.');
  }
  if (!Number.isInteger(mafia) || mafia < 1 || mafia > Math.floor(playerCount / 2) - 1) {
    throw new RangeError('Mafia count is not valid for this room size.');
  }
  if (playerCount === 20 && mafiaCount !== undefined && mafiaCount !== 5 && mafiaCount !== 6) {
    throw new RangeError('For 20 players, choose 5 or 6 mafia.');
  }
  if (playerCount !== 20 && mafiaCount !== undefined && mafiaCount !== getDefaultMafiaCount(playerCount)) {
    throw new RangeError('Custom mafia count is currently available only for 20-player rooms.');
  }
  if (!Number.isInteger(sheriffBullets) || sheriffBullets < 0 || sheriffBullets > 3) {
    throw new RangeError('Sheriff can have 0–3 bullets.');
  }
}

export function buildExpertRoleAllocation(settings: ExpertSettings): RoleAllocation {
  validateExpertSettings(settings);
  const mafia = settings.mafiaCount ?? getDefaultMafiaCount(settings.playerCount);
  const allocation: RoleAllocation = {
    MAFIA: mafia >= 2 ? mafia - 1 : 1,
    DON: mafia >= 2 ? 1 : 0,
    DOCTOR: 1,
    DETECTIVE: 1,
    SHERIFF: 1,
    BULLY: 1,
    CITIZEN: 0,
  };
  const specialCount = Object.values(allocation).reduce((sum, count) => sum + count, 0);
  allocation.CITIZEN = settings.playerCount - specialCount;
  if (allocation.CITIZEN < 0) throw new RangeError('Too many special roles for this room size.');
  return allocation;
}

export type VoteResolution = {
  eliminatedPlayerId: string | null;
  bullyImmunityUsed: boolean;
  reason: 'NO_MAJORITY' | 'BULLY_IMMUNITY' | 'ELIMINATED';
};

/** A Bully survives one successful day-vote elimination; the vote is still consumed. */
export function resolveExpertVote(
  targetPlayerId: string | null,
  targetRole: ExpertRole | null,
  bullyImmunityAvailable: boolean,
  settings: Pick<ExpertSettings, 'bullyVoteImmunity'>,
): VoteResolution {
  if (!targetPlayerId) {
    return { eliminatedPlayerId: null, bullyImmunityUsed: false, reason: 'NO_MAJORITY' };
  }
  if (targetRole === 'BULLY' && settings.bullyVoteImmunity && bullyImmunityAvailable) {
    return { eliminatedPlayerId: null, bullyImmunityUsed: true, reason: 'BULLY_IMMUNITY' };
  }
  return { eliminatedPlayerId: targetPlayerId, bullyImmunityUsed: false, reason: 'ELIMINATED' };
}

export type DetectiveCheck = { detectiveId: string; targetId: string; result: 'MAFIA' | 'NOT_MAFIA' };
export type SheriffIntel = { checkedPlayerId: string };

/** Sheriff learns only whom the Detective checked that night, not the result. */
export function getSheriffIntel(
  check: DetectiveCheck | null,
  settings: Pick<ExpertSettings, 'sheriffSeesDetectiveTarget'>,
): SheriffIntel | null {
  if (!check || !settings.sheriffSeesDetectiveTarget) return null;
  return { checkedPlayerId: check.targetId };
}

export function spendSheriffBullet(currentBullets: number): number {
  if (!Number.isInteger(currentBullets) || currentBullets < 0 || currentBullets > 3) {
    throw new RangeError('Invalid Sheriff bullet count.');
  }
  if (currentBullets === 0) throw new Error('Sheriff has no bullets left.');
  return currentBullets - 1;
}
