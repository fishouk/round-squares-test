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

export interface User {
  id: string;
  username: string;
  role: UserRole;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface Round {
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

