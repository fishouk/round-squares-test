import Fastify from 'fastify';
import cors from '@fastify/cors';
import { config } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/database';
import { authRoutes } from './routes/auth.routes';
import { roundRoutes } from './routes/round.routes';
import { tapRoutes } from './routes/tap.routes';

async function buildServer() {
  const fastify = Fastify({
    logger: {
      level: 'info',
    },
  });

  // Разрешаем пустое body с application/json
  fastify.addContentTypeParser('application/json', { parseAs: 'string' }, function (_req, body, done) {
    try {
      const json = body === '' ? {} : JSON.parse(body as string);
      done(null, json);
    } catch (err) {
      done(err as Error, undefined);
    }
  });

  await fastify.register(cors, {
    origin: true,
    credentials: true,
  });

  fastify.get('/health', async () => {
    return { status: 'ok' };
  });

  await fastify.register(authRoutes, { prefix: '/api/auth' });
  await fastify.register(roundRoutes, { prefix: '/api' });
  await fastify.register(tapRoutes, { prefix: '/api' });

  return fastify;
}

async function start() {
  try {
    await connectDatabase();

    const fastify = await buildServer();

    await fastify.listen({
      port: config.port,
      host: '0.0.0.0',
    });

    console.log(`Server is running on http://localhost:${config.port}`);
    console.log(`Round duration: ${config.roundDuration} seconds`);
    console.log(`Cooldown duration: ${config.cooldownDuration} seconds`);

    const shutdown = async () => {
      console.log('Shutting down gracefully...');
      await fastify.close();
      await disconnectDatabase();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();

