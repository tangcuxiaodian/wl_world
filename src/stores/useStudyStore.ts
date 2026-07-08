import { create } from 'zustand';
import type { AmbientSoundType, TimerStatus } from '@/types';
import * as focusQueries from '@/db/queries/focus';

interface StudyState {
  // Timer
  timerStatus: TimerStatus;
  presetDuration: number; // minutes
  customDuration: number | null;
  remainingSeconds: number;
  goal: string;

  // Ambient sound
  activeSound: AmbientSoundType | null;
  soundVolume: number;

  // Stats
  todayTotalMinutes: number;
  weekTotalMinutes: number;
  consecutiveDays: number;
  weekFocusData: { date: string; minutes: number }[];

  // Actions - Timer
  setPreset: (minutes: number) => void;
  setCustomDuration: (minutes: number) => void;
  setGoal: (goal: string) => void;
  setTimerStatus: (status: TimerStatus) => void;
  tick: () => void;
  resetTimer: () => void;

  // Actions - Sound
  setActiveSound: (sound: AmbientSoundType | null) => void;
  setSoundVolume: (vol: number) => void;

  // Actions - Stats
  loadStats: () => Promise<void>;
  completeSession: () => Promise<void>;
}

export const useStudyStore = create<StudyState>((set, get) => ({
  timerStatus: 'idle',
  presetDuration: 25,
  customDuration: null,
  remainingSeconds: 25 * 60,
  goal: '',
  activeSound: null,
  soundVolume: 0.5,
  todayTotalMinutes: 0,
  weekTotalMinutes: 0,
  consecutiveDays: 0,
  weekFocusData: [],

  setPreset: (minutes) => {
    set({ presetDuration: minutes, remainingSeconds: minutes * 60, timerStatus: 'idle' });
  },
  setCustomDuration: (minutes) => {
    set({ customDuration: minutes, remainingSeconds: minutes * 60, timerStatus: 'idle' });
  },
  setGoal: (goal) => set({ goal }),
  setTimerStatus: (status) => set({ timerStatus: status }),
  tick: () => {
    const { remainingSeconds } = get();
    if (remainingSeconds <= 1) {
      set({ remainingSeconds: 0, timerStatus: 'finished' });
    } else {
      set({ remainingSeconds: remainingSeconds - 1 });
    }
  },
  resetTimer: () => {
    const { presetDuration, customDuration } = get();
    const duration = customDuration || presetDuration;
    set({ remainingSeconds: duration * 60, timerStatus: 'idle', goal: '' });
  },
  setActiveSound: (sound) => set({ activeSound: sound }),
  setSoundVolume: (vol) => set({ soundVolume: vol }),

  loadStats: async () => {
    const [today, week, streak, weekData] = await Promise.all([
      focusQueries.getTodayTotalMinutes(),
      focusQueries.getWeekTotalMinutes(),
      focusQueries.getConsecutiveDays(),
      focusQueries.getWeekFocusData(),
    ]);
    set({
      todayTotalMinutes: today,
      weekTotalMinutes: week,
      consecutiveDays: streak,
      weekFocusData: weekData,
    });
  },

  completeSession: async () => {
    const { presetDuration, customDuration, goal, activeSound, timerStatus } = get();
    const duration = customDuration || presetDuration;
    if (timerStatus !== 'finished') return;

    await focusQueries.addFocusSession({
      date: new Date().toISOString().split('T')[0],
      duration: duration * 60,
      goal: goal || '未设定目标',
      completed: true,
      ambient_sound: activeSound,
    });

    // Reload stats after saving
    await get().loadStats();
    set({ timerStatus: 'idle', goal: '' });
  },
}));
