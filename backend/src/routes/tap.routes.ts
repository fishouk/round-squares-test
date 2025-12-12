import { FastifyInstance } from 'fastify';
import { TapController } from '../controllers/tap.controller';
import { authenticate } from '../middleware/auth';

export async function tapRoutes(fastify: FastifyInstance): Promise<void> {
  const tapController = new TapController();

  fastify.post('/rounds/:roundId/tap', {
    preHandler: [authenticate],
    handler: tapController.tap.bind(tapController),
  });
}


