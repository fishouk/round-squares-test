import { FastifyRequest, FastifyReply } from 'fastify';
import { RoundService } from '../services/round.service';
import { UserRole } from '../types';

export class RoundController {
  private roundService: RoundService;

  constructor() {
    this.roundService = new RoundService();
  }

  async createRound(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user || request.user.role !== UserRole.ADMIN) {
        reply.status(403).send({ error: 'Only admins can create rounds' });
        return;
      }

      const round = await this.roundService.createRound();
      reply.status(201).send(round);
    } catch (error) {
      console.error('Create round error:', error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  }

  async getRounds(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const userId = request.user?.userId;
      const rounds = await this.roundService.getRounds(userId);
      reply.status(200).send(rounds);
    } catch (error) {
      console.error('Get rounds error:', error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  }

  async getRound(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { id } = request.params;
      const userId = request.user?.userId;
      
      const round = await this.roundService.getRound(id, userId);
      reply.status(200).send(round);
    } catch (error) {
      if (error instanceof Error && error.message === 'Round not found') {
        reply.status(404).send({ error: 'Round not found' });
      } else {
        console.error('Get round error:', error);
        reply.status(500).send({ error: 'Internal server error' });
      }
    }
  }
}


