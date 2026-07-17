import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,

      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          });
          const data = await res.json();
          if (res.ok && data.token) {
            set({ user: data.user, token: data.token, isLoading: false });
            return { success: true };
          }
          set({ isLoading: false });
          return { success: false, error: data.error || 'Login fehlgeschlagen' };
        } catch {
          set({ isLoading: false });
          return { success: false, error: 'Netzwerkfehler' };
        }
      },

      register: async (data) => {
        set({ isLoading: true });
        try {
          const res = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
          });
          const result = await res.json();
          if (res.ok && result.token) {
            set({ user: result.user, token: result.token, isLoading: false });
            return { success: true };
          }
          set({ isLoading: false });
          return { success: false, error: result.error || 'Registrierung fehlgeschlagen' };
        } catch {
          set({ isLoading: false });
          return { success: false, error: 'Netzwerkfehler' };
        }
      },

      logout: () => set({ user: null, token: null }),

      fetchProfile: async () => {
        const token = get().token;
        if (!token) return;
        try {
          const res = await fetch('/api/auth/me', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const data = await res.json();
            set({ user: data });
          } else {
            set({ user: null, token: null });
          }
        } catch {
          // silent
        }
      },

      getAuthHeaders: () => {
        const token = get().token;
        return token ? { Authorization: `Bearer ${token}` } : {};
      },
    }),
    {
      name: 'voltride-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);
