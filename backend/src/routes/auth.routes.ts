import { FastifyInstance } from 'fastify';
import { AuthController } from '../controllers/auth.controller';

export async function authRoutes(fastify: FastifyInstance): Promise<void> {
  const authController = new AuthController();

  fastify.post('/login', {
    handler: authController.login.bind(authController),
  });
}


