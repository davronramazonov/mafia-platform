export interface ExpertRoomSettings {
  enabled: boolean;
  mafiaCount?: number;
  sheriffBullets: number;
  bullyVoteImmunity: boolean;
  sheriffSeesDetectiveTarget: boolean;
}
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
export interface DemoRoom {
  id:string; title:string; visibility:'PUBLIC'|'PRIVATE'|'PASSWORD'; status:'WAITING'|'IN_PROGRESS'|'FINISHED'; playerCount:number; maxPlayers:number;
  hostId: string;
  password?: string;
  players: string[];
  expertSettings: ExpertRoomSettings;
}
export const users: DemoUser[] = [
  { id: 'u_demo', telegramId: '1000001', displayName: 'Demo Player', isPro: false, proUntil: null },
  { id: 'u_pro', telegramId: '1000002', displayName: 'PRO Player', isPro: true, proUntil: null }
];
export const features: FeatureSetting[] = [
  { featureKey: 'create_room', title: 'Xona yaratish', mode: 'FREE', freeUntil: null },
  { featureKey: 'private_rooms', title: 'Yopiq xonalar', mode: 'PRO_ONLY', freeUntil: null },
  { featureKey: 'custom_roles', title: 'Maxsus rollar', mode: 'FREE', freeUntil: null },
  { featureKey: 'voice_chat', title: 'Ovozli chat', mode: 'FREE', freeUntil: null },
  { featureKey: 'tournaments', title: 'Turnirlar', mode: 'PRO_ONLY', freeUntil: null },
  { featureKey: 'gifts', title: 'Sovg‘alar', mode: 'FREE', freeUntil: null }
];
export const rooms: DemoRoom[] = [
  { id: 'room_demo', title: 'Kechki Mafia', visibility: 'PUBLIC', status: 'WAITING', playerCount: 3, maxPlayers: 10, hostId: 'u_demo', players: ['u_demo', 'u_pro', 'guest_3'], expertSettings: { enabled: false, sheriffBullets: 3, bullyVoteImmunity: true, sheriffSeesDetectiveTarget: true } }
];
export const audit: Array<{ id: string; adminId: string; target: string; action: string; at: string }> = [];
export const hasPro = (user: DemoUser) => user.isPro && (!user.proUntil || new Date(user.proUntil).getTime() > Date.now());
export interface DemoGame {
 id:string; roomId:string; phase:'LOBBY'|'NIGHT'|'DAY'|'VOTING'|'FINISHED'; day:number;
 players:Array<{userId:string;role:string;alive:boolean; sheriffBullets?:number; bullyImmunityAvailable?:boolean}>;
 votes:Record<string,string>; winner:string|null; log:string[];
 nightActions:Record<string,{action:string;targetId:string}>;
 expertSettings?: ExpertRoomSettings; sheriffIntel?: {checkedPlayerId:string;day:number}|null;
}
export const games:DemoGame[]=[];
export const friendships:Array<{from:string;to:string;status:'PENDING'|'ACCEPTED'}>=[];
export const reports:Array<{id:string;from:string;target:string;reason:string;status:'OPEN'|'RESOLVED'}>=[];
export const wallets:Record<string,number>={u_demo:100,u_pro:500};
export const giftCatalog=[{id:'rose',title:'Atirgul',price:10},{id:'crown',title:'Toj',price:100}];
export const transactions:Array<{id:string;userId:string;kind:string;amount:number;createdAt:string}>=[];
