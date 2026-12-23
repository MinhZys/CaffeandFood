import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';
import apiClient from '@/api/client';
import { API_ENDPOINTS } from '@/api/endpoints';

interface LoginResponse {
  accessToken: string;
  expiresIn: number;
  user: User;
}

interface RegisterPayload {
  username: string;
  password: string;
  fullName: string;
  email?: string;
  phone?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: async (username, password) => {
        const { data } = await apiClient.post<LoginResponse>(
          API_ENDPOINTS.AUTH.LOGIN,
          { username, password }
        );
        localStorage.setItem('caffefood_token', data.accessToken);
        set({ user: data.user, isAuthenticated: true });
        return data.user;
      },
      register: async (payload) => {
        const { data } = await apiClient.post<LoginResponse>(
          API_ENDPOINTS.AUTH.REGISTER,
          payload
        );
        localStorage.setItem('caffefood_token', data.accessToken);
        set({ user: data.user, isAuthenticated: true });
        return data.user;
      },
      logout: async () => {
        try {
          await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
        } finally {
          localStorage.removeItem('caffefood_token');
          set({ user: null, isAuthenticated: false });
        }
      },
    }),
    { name: 'caffefood-auth' }
  )
);
