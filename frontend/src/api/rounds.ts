import { apiClient } from './client';
import { Round } from '../types';

export const roundsApi = {
  async getRounds(): Promise<Round[]> {
    return apiClient.get<Round[]>('/rounds');
  },

  async getRound(id: string): Promise<Round> {
    return apiClient.get<Round>(`/rounds/${id}`);
  },

  async createRound(): Promise<Round> {
    return apiClient.post<Round>('/rounds');
  },

  async tap(roundId: string): Promise<{ myScore: number; tapCount: number }> {
    return apiClient.post<{ myScore: number; tapCount: number }>(
      `/rounds/${roundId}/tap`
    );
  },
};


