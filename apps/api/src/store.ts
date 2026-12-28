import type { RoomSummary } from '@mafia/shared';

export interface DemoUser {
  id: string;
  telegramId: string;
  displayName: string;
  isPro: boolean;
  proUntil: string | null;
}
export interface FeatureSetting {
  featureKey: string;
  title: string;
  mode: 'FREE' | 'PRO_ONLY' | 'TEMPORARILY_FREE' | 'DISABLED';
  freeUntil: string | null;
}
export interface DemoRoom extends RoomSummary {
  hostId: string;
  password?: string;
  players: string[];
}

export const users: DemoUser[] = [
  { id: 'u_demo', telegramId: '1000001', displayName: 'Demo Player', isPro: false, proUntil: null },
  { id: 'u_pro', telegramId: '1000002', displayName: 'PRO Player', isPro: true, proUntil: null }
];
export const features: FeatureSetting[] = [
  { featureKey: 'create_room', title: 'Xona yaratish', mode: 'FREE', freeUntil: null },
  { featureKey: 'private_rooms', title: 'Yopiq xonalar', mode: 'PRO_ONLY', freeUntil: null },
  { featureKey: 'custom_roles', title: 'Maxsus rollar', mode: 'PRO_ONLY', freeUntil: null },
  { featureKey: 'voice_chat', title: 'Ovozli chat', mode: 'FREE', freeUntil: null },
  { featureKey: 'tournaments', title: 'Turnirlar', mode: 'PRO_ONLY', freeUntil: null },
  { featureKey: 'gifts', title: 'Sovg‘alar', mode: 'FREE', freeUntil: null }
];
export const rooms: DemoRoom[] = [
  { id: 'room_demo', title: 'Kechki Mafia', visibility: 'PUBLIC', status: 'WAITING', playerCount: 3, maxPlayers: 10, hostId: 'u_demo', players: ['u_demo', 'u_pro', 'guest_3'] }
];
export const audit: Array<{ id: string; adminId: string; target: string; action: string; at: string }> = [];
export const hasPro = (user: DemoUser) => user.isPro && (!user.proUntil || new Date(user.proUntil).getTime() > Date.now());
