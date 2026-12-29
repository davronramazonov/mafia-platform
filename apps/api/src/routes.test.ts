import test from 'node:test';
import assert from 'node:assert/strict';
import Fastify from 'fastify';
import { registerRoutes } from './routes.js';
import { rooms } from './store.js';

async function makeApp() {
  const app = Fastify();
  await registerRoutes(app);
  return app;
}

test('room creation rejects player counts outside 6–20', async () => {
  const app = await makeApp();
  try {
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/rooms',
      payload: { maxPlayers: 5 },
    });
    assert.equal(response.statusCode, 400);
    assert.equal(response.json().error, 'INVALID_PLAYER_COUNT');
  } finally {
    await app.close();
  }
});

test('password-protected room requires a password', async () => {
  const app = await makeApp();
  try {
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/rooms',
      payload: { visibility: 'PASSWORD', maxPlayers: 8 },
    });
    assert.equal(response.statusCode, 400);
    assert.equal(response.json().error, 'PASSWORD_REQUIRED');
  } finally {
    await app.close();
  }
});

test('private rooms are rejected for users without PRO', async () => {
  const app = await makeApp();
  try {
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/rooms',
      payload: { visibility: 'PRIVATE', maxPlayers: 8, userId: 'u_demo' },
    });
    assert.equal(response.statusCode, 403);
    assert.equal(response.json().error, 'PRO_REQUIRED');
  } finally {
    await app.close();
  }
});

test('public room creation returns a safe room without its password field', async () => {
  const app = await makeApp();
  let createdId: string | undefined;
  try {
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/rooms',
      payload: { title: 'API test room', visibility: 'PUBLIC', maxPlayers: 8 },
    });
    assert.equal(response.statusCode, 201);
    const room = response.json();
    createdId = room.id;
    assert.equal(room.title, 'API test room');
    assert.equal(room.playerCount, 1);
    assert.equal('password' in room, false);
  } finally {
    if (createdId) {
      const index = rooms.findIndex((room) => room.id === createdId);
      if (index >= 0) rooms.splice(index, 1);
    }
    await app.close();
  }
});

test('admin endpoints fail closed when no admin token is configured', async () => {
  const previous = process.env.MAFIA_ADMIN_TOKEN;
  delete process.env.MAFIA_ADMIN_TOKEN;
  const app = await makeApp();
  try {
    const response = await app.inject({ method: 'GET', url: '/api/v1/admin/features' });
    assert.equal(response.statusCode, 401);
    assert.equal(response.json().error, 'ADMIN_REQUIRED');
  } finally {
    if (previous === undefined) delete process.env.MAFIA_ADMIN_TOKEN;
    else process.env.MAFIA_ADMIN_TOKEN = previous;
    await app.close();
  }
});
