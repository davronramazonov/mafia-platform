import { randomInt } from 'node:crypto';

export type Faction = 'MAFIA' | 'CITIZENS';
export type MatchPlayerState = { role: string; alive: boolean };

export function secureShuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = randomInt(index + 1);
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

export function getFactionWinner(players: readonly MatchPlayerState[]): Faction | null {
  const living = players.filter((player) => player.alive);
  const mafiaCount = living.filter((player) => player.role === 'MAFIA' || player.role === 'DON').length;
  const citizenCount = living.length - mafiaCount;
  if (mafiaCount === 0) return 'CITIZENS';
  if (mafiaCount >= citizenCount) return 'MAFIA';
  return null;
}

export function getUniqueVoteLeader(votes: readonly string[]): string | null {
  if (votes.length === 0) return null;
  const counts = new Map<string, number>();
  for (const targetId of votes) counts.set(targetId, (counts.get(targetId) ?? 0) + 1);
  const highest = Math.max(...counts.values());
  const leaders = [...counts.entries()].filter(([, count]) => count === highest);
  return leaders.length === 1 ? leaders[0][0] : null;
}
