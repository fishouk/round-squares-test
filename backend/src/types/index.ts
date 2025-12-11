export enum UserRole {
  SURVIVOR = 'SURVIVOR',
  NIKITA = 'NIKITA',
  ADMIN = 'ADMIN',
}

export enum RoundStatus {
  COOLDOWN = 'COOLDOWN',
  ACTIVE = 'ACTIVE',
  FINISHED = 'FINISHED',
}

export interface JwtPayload {
  userId: string;
  username: string;
  role: UserRole;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    username: string;
    role: UserRole;
  };
}

export interface RoundInfo {
  id: string;
  startDate: string;
  endDate: string;
  cooldownStart: string;
  status: RoundStatus;
  totalScore: number;
  winner?: {
    username: string;
    score: number;
  };
  topPlayers?: Array<{
    username: string;
    score: number;
  }>;
  myScore?: number;
}

export interface TapResponse {
  myScore: number;
  tapCount: number;
}

