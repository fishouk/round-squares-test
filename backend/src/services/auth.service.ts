import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/database';
import { config } from '../config/env';
import { UserRole, LoginResponse } from '../types';

export class AuthService {
  private static readonly SALT_ROUNDS = 10;

  private static determineRole(username: string): UserRole {
    const lowerUsername = username.toLowerCase();
    
    if (lowerUsername === 'admin') {
      return UserRole.ADMIN;
    }
    
    if (lowerUsername === 'nikita') {
      return UserRole.NIKITA;
    }
    
    return UserRole.SURVIVOR;
  }

  async login(username: string, password: string): Promise<LoginResponse> {
    let user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      const hashedPassword = await bcrypt.hash(password, AuthService.SALT_ROUNDS);
      const role = AuthService.determineRole(username);
      
      user = await prisma.user.create({
        data: {
          username,
          password: hashedPassword,
          role,
        },
      });
    } else {
      const isPasswordValid = await bcrypt.compare(password, user.password);
      
      if (!isPasswordValid) {
        throw new Error('Invalid password');
      }
    }

    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        role: user.role,
      },
      config.jwtSecret,
      { expiresIn: '24h' }
    );

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role as UserRole,
      },
    };
  }
}

