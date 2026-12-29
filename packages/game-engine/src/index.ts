import type { GamePhase, PlayerRole } from '@mafia/shared';

export interface GamePlayer { id: string; role: PlayerRole; isAlive: boolean; }
export interface GameState { phase: GamePhase; day: number; players: GamePlayer[]; winner: 'MAFIA' | 'CITIZENS' | null; }

export function createRoleSet(count: number): PlayerRole[] {
  if (!Number.isInteger(count) || count < 6 || count > 20) throw new Error('Oyinchilar soni 6 dan 20 gacha bolishi kerak');
  const mafia = Math.max(1, Math.floor(count / 4));
  return shuffle([
    ...Array<PlayerRole>(mafia).fill('MAFIA'), 'DOCTOR', 'DETECTIVE',
    ...Array<PlayerRole>(count - mafia - 2).fill('CITIZEN')
  ]);
}

export function assignRoles(ids: string[]): GamePlayer[] {
  const roles = createRoleSet(ids.length);
  return ids.map((id, index) => ({ id, role: roles[index], isAlive: true }));
}

export function determineWinner(players: GamePlayer[]): 'MAFIA' | 'CITIZENS' | null {
  const alive = players.filter((p) => p.isAlive);
  const mafia = alive.filter((p) => p.role === 'MAFIA' || p.role === 'DON').length;
  if (mafia === 0) return 'CITIZENS';
  if (mafia >= alive.length - mafia) return 'MAFIA';
  return null;
}

export function nextPhase(phase: GamePhase): GamePhase {
  const flow: Record<GamePhase, GamePhase> = { LOBBY: 'NIGHT', NIGHT: 'DAY', DAY: 'VOTING', VOTING: 'NIGHT', FINISHED: 'FINISHED' };
  if (phase === 'FINISHED') throw new Error('Game already finished');
  return flow[phase];
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export * from './expert-mode.js';
