import { create } from 'zustand';

export interface CustomBackground {
  id: string;
  name: string;
  dataUrl: string;
  createdAt: string;
}

function loadCustomBgs(): CustomBackground[] {
  try {
    return JSON.parse(localStorage.getItem('spaceos:customBgs') || '[]');
  } catch { return []; }
}

interface AppState {
  backgroundId: string;
  cardOpacity: number;
  fontSize: 'sm' | 'md' | 'lg';
  notificationsEnabled: boolean;
  dailyReminderTime: string;
  bgFixed: boolean;
  customBackgrounds: CustomBackground[];

  setBackground: (id: string) => void;
  setCardOpacity: (opacity: number) => void;
  setFontSize: (size: 'sm' | 'md' | 'lg') => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setDailyReminderTime: (time: string) => void;
  setBgFixed: (fixed: boolean) => void;
  addCustomBackground: (name: string, dataUrl: string) => void;
  removeCustomBackground: (id: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  backgroundId: localStorage.getItem('spaceos:bg') || 'sunset-mountain',
  cardOpacity: Number(localStorage.getItem('spaceos:opacity')) || 0.12,
  fontSize: (localStorage.getItem('spaceos:fontSize') as 'sm' | 'md' | 'lg') || 'md',
  notificationsEnabled: localStorage.getItem('spaceos:notif') !== 'false',
  dailyReminderTime: localStorage.getItem('spaceos:reminder') || '08:00',
  bgFixed: localStorage.getItem('spaceos:bgFixed') !== 'false',
  customBackgrounds: loadCustomBgs(),

  setBackground: (id) => {
    localStorage.setItem('spaceos:bg', id);
    set({ backgroundId: id });
  },
  setCardOpacity: (opacity) => {
    localStorage.setItem('spaceos:opacity', String(opacity));
    set({ cardOpacity: opacity });
  },
  setFontSize: (size) => {
    localStorage.setItem('spaceos:fontSize', size);
    set({ fontSize: size });
  },
  setNotificationsEnabled: (enabled) => {
    localStorage.setItem('spaceos:notif', String(enabled));
    set({ notificationsEnabled: enabled });
  },
  setDailyReminderTime: (time) => {
    localStorage.setItem('spaceos:reminder', time);
    set({ dailyReminderTime: time });
  },
  setBgFixed: (fixed) => {
    localStorage.setItem('spaceos:bgFixed', String(fixed));
    set({ bgFixed: fixed });
  },
  addCustomBackground: (name, dataUrl) => {
    const newBg: CustomBackground = {
      id: 'custom-' + Date.now(),
      name,
      dataUrl,
      createdAt: new Date().toISOString(),
    };
    const updated = [...get().customBackgrounds, newBg];
    localStorage.setItem('spaceos:customBgs', JSON.stringify(updated));
    localStorage.setItem('spaceos:bg', newBg.id);
    set({ customBackgrounds: updated, backgroundId: newBg.id });
  },
  removeCustomBackground: (id) => {
    const updated = get().customBackgrounds.filter((b) => b.id !== id);
    localStorage.setItem('spaceos:customBgs', JSON.stringify(updated));
    // If the removed bg was active, switch to default
    if (get().backgroundId === id) {
      localStorage.setItem('spaceos:bg', 'sunset-mountain');
      set({ backgroundId: 'sunset-mountain', customBackgrounds: updated });
    } else {
      set({ customBackgrounds: updated });
    }
  },
}));
