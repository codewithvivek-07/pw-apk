// src/store/useStore.ts
import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

export interface EnrolledBatch {
  _id: string;
  batchId: string;
  name: string;
}

export interface User {
  _id?: string;
  name?: string;
  phoneNo?: string;
  email?: string;
  tag?: string;
  telegramId?: string;
}

interface ServerInfo {
  webName?: string;
  tg_channel?: string;
  tg_bot?: string;
  isDirectLoginOpen?: boolean;
}

interface AppState {
  // Auth
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  serverInfo: ServerInfo | null;

  // Enrolled batches
  enrolledBatches: EnrolledBatch[];
  selectedBatch: EnrolledBatch | null;

  // Actions
  setToken: (token: string | null) => void;
  setUser: (user: User | null) => void;
  setServerInfo: (info: ServerInfo) => void;
  setEnrolledBatches: (batches: EnrolledBatch[]) => void;
  setSelectedBatch: (batch: EnrolledBatch | null) => void;
  logout: () => Promise<void>;
  initializeAuth: () => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  isAuthenticated: false,
  user: null,
  token: null,
  serverInfo: null,
  enrolledBatches: [],
  selectedBatch: null,

  setToken: (token) => {
    set({ token, isAuthenticated: !!token });
    if (token) {
      SecureStore.setItemAsync('accessToken', token).catch(() => {});
    } else {
      SecureStore.deleteItemAsync('accessToken').catch(() => {});
    }
  },

  setUser: (user) => set({ user }),

  setServerInfo: (serverInfo) => set({ serverInfo }),

  setEnrolledBatches: (enrolledBatches) => set({ enrolledBatches }),

  setSelectedBatch: (selectedBatch) => {
    set({ selectedBatch });
    if (selectedBatch) {
      SecureStore.setItemAsync('selectedBatch', JSON.stringify(selectedBatch)).catch(() => {});
    }
  },

  logout: async () => {
    await SecureStore.deleteItemAsync('accessToken').catch(() => {});
    await SecureStore.deleteItemAsync('refreshToken').catch(() => {});
    await SecureStore.deleteItemAsync('selectedBatch').catch(() => {});
    set({
      isAuthenticated: false,
      user: null,
      token: null,
      enrolledBatches: [],
      selectedBatch: null,
    });
  },

  initializeAuth: async () => {
    try {
      const token = await SecureStore.getItemAsync('accessToken');
      if (token) {
        set({ token, isAuthenticated: true });
        // Try to restore selected batch
        const savedBatch = await SecureStore.getItemAsync('selectedBatch');
        if (savedBatch) {
          set({ selectedBatch: JSON.parse(savedBatch) });
        }
      }
    } catch {
      set({ isAuthenticated: false, token: null });
    }
  },
}));
