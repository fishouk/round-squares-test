import { FastifyInstance } from 'fastify';
import { RoundController } from '../controllers/round.controller';
import { authenticate } from '../middleware/auth';

export async function roundRoutes(fastify: FastifyInstance): Promise<void> {
  const roundController = new RoundController();

  fastify.post('/rounds', {
    preHandler: [authenticate],
    handler: roundController.createRound.bind(roundController),
  });

  fastify.get('/rounds', {
    preHandler: [authenticate],
    handler: roundController.getRounds.bind(roundController),
  });

  fastify.get('/rounds/:id', {
    preHandler: [authenticate],
    handler: roundController.getRound.bind(roundController),
  });
}


