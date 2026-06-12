import { create } from 'zustand';
import type { User, UserRole } from '@/types';
import { mockUsers } from '@/mock/data';

interface UserState {
  currentUser: User | null;
  users: User[];
  isAuthenticated: boolean;
  login: (userId: string, password: string) => Promise<boolean>;
  logout: () => void;
  setCurrentUser: (user: User | null) => void;
  getUserById: (id: string) => User | undefined;
  getUsersByRole: (role: UserRole) => User[];
  updateUser: (user: User) => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  currentUser: null,
  users: mockUsers,
  isAuthenticated: false,

  login: async (userId: string, password: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const user = mockUsers.find(u => u.id === userId);
    if (user && password === '123456') {
      set({ currentUser: user, isAuthenticated: true });
      return true;
    }
    return false;
  },

  logout: () => {
    set({ currentUser: null, isAuthenticated: false });
  },

  setCurrentUser: (user: User | null) => {
    set({ currentUser: user, isAuthenticated: !!user });
  },

  getUserById: (id: string) => {
    return get().users.find(u => u.id === id);
  },

  getUsersByRole: (role: UserRole) => {
    return get().users.filter(u => u.role === role);
  },

  updateUser: (updatedUser: User) => {
    set(state => ({
      users: state.users.map(u => u.id === updatedUser.id ? updatedUser : u),
      currentUser: state.currentUser?.id === updatedUser.id ? updatedUser : state.currentUser,
    }));
  },
}));
