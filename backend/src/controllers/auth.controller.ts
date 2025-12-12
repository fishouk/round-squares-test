import { FastifyRequest, FastifyReply } from 'fastify';
import { AuthService } from '../services/auth.service';
import { LoginRequest } from '../types';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  async login(
    request: FastifyRequest<{ Body: LoginRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { username, password } = request.body;

      if (!username || !password) {
        reply.status(400).send({ error: 'Username and password are required' });
        return;
      }

      const result = await this.authService.login(username, password);
      reply.status(200).send(result);
    } catch (error) {
      if (error instanceof Error && error.message === 'Invalid password') {
        reply.status(401).send({ error: 'Invalid password' });
      } else {
        console.error('Login error:', error);
        reply.status(500).send({ error: 'Internal server error' });
      }
    }
  }
}


