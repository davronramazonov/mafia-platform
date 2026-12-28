import Fastify from 'fastify';
import cors from '@fastify/cors';
import { registerRoutes } from './routes.js';

const app = Fastify({ logger: true });
const port = Number(process.env.API_PORT ?? 3000);
const host = process.env.API_HOST ?? '0.0.0.0';

await app.register(cors, { origin: true });

app.get('/health', async () => ({ status: 'ok', service: 'mafia-api' }));
app.get('/ready', async () => ({ status: 'ready' }));
app.get('/api/v1', async () => ({ name: 'Mafia Platform API', version: '0.1.0', demo: true }));
await registerRoutes(app);

app.setErrorHandler((error, _request, reply) => {
  app.log.error(error);
  reply.status(500).send({ error: 'INTERNAL_SERVER_ERROR', message: 'Server xatosi' });
});

try {
  await app.listen({ port, host });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
