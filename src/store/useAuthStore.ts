import { create } from 'zustand';

type Role = 'ADMIN' | 'STAFF' | 'CUSTOMER';

interface AuthState {
  user: {
    id: string;
    name: string;
    phone: string;
    role: Role;
  } | null;
  login: (user: AuthState['user']) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null, // Initially not logged in
  login: (user) => set({ user }),
  logout: () => set({ user: null }),
}));
