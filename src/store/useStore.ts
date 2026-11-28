import { create } from 'zustand';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';

interface User {
  id: string;
  email: string;
  role: 'tourist' | 'guide' | 'admin';
  name?: string;
  phone?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  setUser: (user: User | null, token: string | null) => void;
  setRole: (role: 'tourist' | 'guide' | 'admin') => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null, // { id: '1', email: 'user@test.by', role: 'tourist', name: 'Артем' },
  token: null,
  loading: false,
  setUser: (user, token) => set({ user, token }),
  setRole: (role) => set((state) => ({ 
    user: state.user ? { ...state.user, role } : null 
  })),
  logout: () => {
    void signOut(auth).catch(error => console.warn('Firebase sign-out:', error.code));
    set({ user: null, token: null });
  },
}));

interface Tour {
  id: string;
  title: string;
  days: any[];
  preferences?: { budget?: number };
  status: 'draft' | 'active' | 'completed';
}

interface AppState {
  myTours: Tour[];
  favorites: string[];
  paymentMethods: any[];
  darkTheme: boolean;
  addTour: (tour: Tour) => void;
  toggleFavorite: (id: string) => void;
  addPaymentMethod: (method: any) => void;
  removePaymentMethod: (id: string) => void;
  toggleDarkTheme: (value: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  myTours: [],
  favorites: [],
  paymentMethods: [{ id: '1', type: 'VISA', last4: '4242', isDefault: true, bgImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop' }],
  darkTheme: false,
  addTour: (tour) => set((state) => ({ myTours: [...state.myTours, tour] })),
  toggleFavorite: (id) => set((state) => ({
    favorites: state.favorites.includes(id) 
      ? state.favorites.filter(f => f !== id) 
      : [...state.favorites, id]
  })),
  addPaymentMethod: (method) => set((state) => ({ paymentMethods: [...state.paymentMethods, method] })),
  removePaymentMethod: (id) => set((state) => ({ paymentMethods: state.paymentMethods.filter(p => p.id !== id) })),
  toggleDarkTheme: (value) => set({ darkTheme: value }),
}));
