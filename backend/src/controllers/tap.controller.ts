import { FastifyRequest, FastifyReply } from 'fastify';
import { TapService } from '../services/tap.service';

export class TapController {
  private tapService: TapService;

  constructor() {
    this.tapService = new TapService();
  }

  async tap(
    request: FastifyRequest<{ Params: { roundId: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user) {
        reply.status(401).send({ error: 'Unauthorized' });
        return;
      }

      const { roundId } = request.params;
      const { userId, role } = request.user;

      const result = await this.tapService.tap(userId, roundId, role);
      reply.status(200).send(result);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Round not found') {
          reply.status(404).send({ error: 'Round not found' });
        } else if (error.message === 'Round is not active') {
          reply.status(400).send({ error: 'Round is not active' });
        } else {
          console.error('Tap error:', error);
          reply.status(500).send({ error: 'Internal server error' });
        }
      } else {
        console.error('Tap error:', error);
        reply.status(500).send({ error: 'Internal server error' });
      }
    }
  }
}


