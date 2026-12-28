import type { FastifyInstance } from 'fastify';
import { audit, features, hasPro, rooms, users } from './store.js';

const demoAdmin = (request: any) => request.headers['x-demo-admin'] === 'mafia-demo-admin';
function allowed(userId: string, featureKey: string) {
  const feature = features.find((item) => item.featureKey === featureKey);
  const user = users.find((item) => item.id === userId);
  if (!feature || !user || feature.mode === 'DISABLED') return false;
  if (feature.mode === 'FREE') return true;
  if (feature.mode === 'TEMPORARILY_FREE') return !feature.freeUntil || new Date(feature.freeUntil).getTime() > Date.now() || hasPro(user);
  return hasPro(user);
}

export async function registerRoutes(app: FastifyInstance) {
  app.get('/api/v1/demo', async () => ({
    demo: true,
    user: users[0],
    features,
    rooms: rooms.map(({ password, ...room }) => room),
    rules: { minPlayers: 6, maxPlayers: 20, phases: ['LOBBY', 'NIGHT', 'DAY', 'VOTING', 'FINISHED'] }
  }));

  app.get('/api/v1/rooms', async () => rooms.map(({ password, ...room }) => room));

  app.post<{ Body: { title?: string; visibility?: 'PUBLIC' | 'PRIVATE' | 'PASSWORD'; password?: string; maxPlayers?: number; userId?: string } }>('/api/v1/rooms', async (request, reply) => {
    const body = request.body ?? {};
    const userId = body.userId ?? users[0].id;
    if (!allowed(userId, 'create_room')) return reply.code(403).send({ error: 'FEATURE_LOCKED', message: 'Bu funksiya PRO yoki mavjud emas' });
    const visibility = body.visibility ?? 'PUBLIC';
    if (visibility !== 'PUBLIC' && !allowed(userId, 'private_rooms')) return reply.code(403).send({ error: 'PRO_REQUIRED', message: 'Yopiq xona PRO tarifida' });
    const maxPlayers = Number(body.maxPlayers ?? 10);
    if (maxPlayers < 6 || maxPlayers > 20) return reply.code(400).send({ error: 'INVALID_PLAYER_COUNT', message: 'O‘yinchilar soni 6–20 oralig‘ida bo‘lishi kerak' });
    if (visibility === 'PASSWORD' && !body.password) return reply.code(400).send({ error: 'PASSWORD_REQUIRED', message: 'Parol kiriting' });
    const room = { id: `room_${Date.now()}`, title: (body.title ?? 'Yangi Mafia xonasi').slice(0, 40), visibility, status: 'WAITING' as const, playerCount: 1, maxPlayers, hostId: userId, players: [userId], ...(visibility === 'PASSWORD' ? { password: body.password } : {}) };
    rooms.unshift(room);
    const { password, ...safeRoom } = room;
    return reply.code(201).send(safeRoom);
  });

  app.post<{ Params: { roomId: string }; Body: { userId?: string; password?: string } }>('/api/v1/rooms/:roomId/join', async (request, reply) => {
    const room = rooms.find((item) => item.id === request.params.roomId);
    if (!room) return reply.code(404).send({ error: 'ROOM_NOT_FOUND', message: 'Xona topilmadi' });
    const userId = request.body?.userId ?? users[0].id;
    if (room.status !== 'WAITING' || room.players.length >= room.maxPlayers) return reply.code(409).send({ error: 'ROOM_FULL', message: 'Xonaga qo‘shilib bo‘lmaydi' });
    if (room.visibility === 'PASSWORD' && room.password !== request.body?.password) return reply.code(403).send({ error: 'INVALID_PASSWORD', message: 'Parol noto‘g‘ri' });
    if (!room.players.includes(userId)) room.players.push(userId);
    room.playerCount = room.players.length;
    return { ok: true, playerCount: room.playerCount };
  });

  app.get('/api/v1/admin/features', async (request, reply) => {
    if (!demoAdmin(request)) return reply.code(401).send({ error: 'ADMIN_REQUIRED' });
    return features;
  });

  app.patch<{ Params: { featureKey: string }; Body: { mode?: 'FREE' | 'PRO_ONLY' | 'TEMPORARILY_FREE' | 'DISABLED'; freeUntil?: string | null } }>('/api/v1/admin/features/:featureKey', async (request, reply) => {
    if (!demoAdmin(request)) return reply.code(401).send({ error: 'ADMIN_REQUIRED' });
    const feature = features.find((item) => item.featureKey === request.params.featureKey);
    if (!feature) return reply.code(404).send({ error: 'FEATURE_NOT_FOUND' });
    if (request.body?.mode) feature.mode = request.body.mode;
    if (request.body && 'freeUntil' in request.body) feature.freeUntil = request.body.freeUntil ?? null;
    audit.unshift({ id: String(Date.now()), adminId: 'demo-admin', target: feature.featureKey, action: `feature:${feature.mode}`, at: new Date().toISOString() });
    return feature;
  });

  app.post<{ Params: { userId: string }; Body: { days?: number | null; pro?: boolean } }>('/api/v1/admin/users/:userId/pro', async (request, reply) => {
    if (!demoAdmin(request)) return reply.code(401).send({ error: 'ADMIN_REQUIRED' });
    const user = users.find((item) => item.id === request.params.userId);
    if (!user) return reply.code(404).send({ error: 'USER_NOT_FOUND' });
    user.isPro = request.body?.pro !== false;
    user.proUntil = user.isPro && request.body?.days ? new Date(Date.now() + request.body.days * 86400000).toISOString() : null;
    audit.unshift({ id: String(Date.now()), adminId: 'demo-admin', target: user.id, action: user.isPro ? `grant-pro:${request.body?.days ?? 'unlimited'}` : 'revoke-pro', at: new Date().toISOString() });
    return user;
  });

  app.get('/api/v1/admin/audit', async (request, reply) => {
    if (!demoAdmin(request)) return reply.code(401).send({ error: 'ADMIN_REQUIRED' });
    return audit;
  });
}
