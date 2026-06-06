import { create } from 'zustand';

interface UIState {
  sidebarOpen: boolean;
  isOnline: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setIsOnline: (online: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  isOnline: navigator.onLine,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setIsOnline: (online) => set({ isOnline: online }),
}));
