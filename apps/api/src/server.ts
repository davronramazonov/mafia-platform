import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { registerRoutes } from './routes.js';

const app = Fastify({ logger: true });
const port = Number(process.env.API_PORT ?? 3000);
const host = process.env.API_HOST ?? '0.0.0.0';

const allowedOrigins=(process.env.CORS_ORIGIN??'').split(',').map((value)=>value.trim()).filter(Boolean);
await app.register(cors, { origin: allowedOrigins.length ? allowedOrigins : false, allowedHeaders: ['Content-Type','Authorization'], methods: ['GET','POST','PATCH','DELETE','OPTIONS'] });
await app.register(rateLimit, { max: 120, timeWindow: '1 minute', errorResponseBuilder: () => ({ error: 'RATE_LIMITED', message: 'So‘rovlar soni chegarasidan oshdi. Biroz kuting.' }) });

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
