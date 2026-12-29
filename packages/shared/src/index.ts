export type RoomVisibility = 'PUBLIC' | 'PRIVATE' | 'PASSWORD';
export type RoomStatus = 'WAITING' | 'IN_PROGRESS' | 'FINISHED';
export type GamePhase = 'LOBBY' | 'NIGHT' | 'DAY' | 'VOTING' | 'FINISHED';
export type PlayerRole = 'MAFIA' | 'DON' | 'DOCTOR' | 'DETECTIVE' | 'SHERIFF' | 'BULLY' | 'CITIZEN';

export interface PlayerSummary {
  telegramId: string;
  displayName: string;
  isAlive: boolean;
}

export interface RoomSummary {
  id: string;
  title: string;
  visibility: RoomVisibility;
  status: RoomStatus;
  playerCount: number;
  maxPlayers: number;
}
