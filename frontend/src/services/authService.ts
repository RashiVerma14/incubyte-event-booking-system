import { AuthPayload, AuthUser, LoginCredentials, RegisterPayload } from '../types/auth.types';
import { apiClient } from './apiClient';

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthPayload> {
    const res = await apiClient.post<{ data: AuthPayload }>('/auth/register', payload);
    return res.data.data;
  },

  async login(credentials: LoginCredentials): Promise<AuthPayload> {
    const res = await apiClient.post<{ data: AuthPayload }>('/auth/login', credentials);
    return res.data.data;
  },

  async getMe(): Promise<AuthUser> {
    const res = await apiClient.get<{ data: { user: AuthUser } }>('/auth/me');
    return res.data.data.user;
  },
};
