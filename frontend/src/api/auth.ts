import { apiClient } from './client';
import { LoginResponse } from '../types';

export const authApi = {
  async login(username: string, password: string): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>('/auth/login', {
      username,
      password,
    });
    apiClient.setToken(response.token);
    return response;
  },

  logout(): void {
    apiClient.clearToken();
  },
};


