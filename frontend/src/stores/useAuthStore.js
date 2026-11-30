import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import apiClient from '@/api/client';
import { API_ENDPOINTS } from '@/api/endpoints';
export const useAuthStore = create()(persist((set) => ({
    user: null,
    isAuthenticated: false,
    login: async (username, password) => {
        const { data } = await apiClient.post(API_ENDPOINTS.AUTH.LOGIN, { username, password });
        localStorage.setItem('caffefood_token', data.accessToken);
        set({ user: data.user, isAuthenticated: true });
        return data.user;
    },
    logout: async () => {
        try {
            await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
        }
        finally {
            localStorage.removeItem('caffefood_token');
            set({ user: null, isAuthenticated: false });
        }
    },
}), { name: 'caffefood-auth' }));
