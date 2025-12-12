import dotenv from 'dotenv';

dotenv.config();

interface Config {
  databaseUrl: string;
  jwtSecret: string;
  roundDuration: number;
  cooldownDuration: number;
  port: number;
}

function parseEnvNumber(value: string | undefined, defaultValue: number): number {
  if (!value) {
    return defaultValue;
  }
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? defaultValue : parsed;
}

export const config: Config = {
  databaseUrl: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/the_last_of_guss',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-key',
  roundDuration: parseEnvNumber(process.env.ROUND_DURATION, 60),
  cooldownDuration: parseEnvNumber(process.env.COOLDOWN_DURATION, 30),
  port: parseEnvNumber(process.env.PORT, 3000),
};


