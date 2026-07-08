import { create } from 'zustand';
import type { DiaryEntry, Mood } from '@/types';
import * as diaryQueries from '@/db/queries/diary';

interface MemoryState {
  entries: DiaryEntry[];
  selectedEntry: DiaryEntry | null;
  entriesLoaded: boolean;

  loadEntries: (year?: number, month?: number) => Promise<void>;
  loadAllEntries: () => Promise<void>;
  setSelectedEntry: (entry: DiaryEntry | null) => void;
  createEntry: (data: Omit<DiaryEntry, 'id' | 'created_at' | 'updated_at'>) => Promise<string>;
  updateEntry: (id: string, data: Partial<Omit<DiaryEntry, 'id' | 'created_at'>>) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  getMoodDistribution: () => Promise<{ mood: Mood; count: number }[]>;
}

export const useMemoryStore = create<MemoryState>((set, get) => ({
  entries: [],
  selectedEntry: null,
  entriesLoaded: false,

  loadEntries: async (year, month) => {
    let entries: DiaryEntry[];
    if (year !== undefined && month !== undefined) {
      entries = await diaryQueries.getEntriesByMonth(year, month);
    } else {
      entries = await diaryQueries.getAllEntries();
    }
    set({ entries, entriesLoaded: true });
  },
  loadAllEntries: async () => {
    const entries = await diaryQueries.getAllEntries();
    set({ entries, entriesLoaded: true });
  },
  setSelectedEntry: (entry) => set({ selectedEntry: entry }),
  createEntry: async (data) => {
    const id = await diaryQueries.createDiaryEntry(data);
    await get().loadAllEntries();
    return id;
  },
  updateEntry: async (id, data) => {
    await diaryQueries.updateDiaryEntry(id, data);
    await get().loadAllEntries();
    // Update selectedEntry if it's the same one
    const selected = get().selectedEntry;
    if (selected?.id === id) {
      const updated = await diaryQueries.getDiaryEntry(id);
      if (updated) set({ selectedEntry: updated });
    }
  },
  deleteEntry: async (id) => {
    await diaryQueries.deleteDiaryEntry(id);
    set({ selectedEntry: null });
    await get().loadAllEntries();
  },
  getMoodDistribution: async () => {
    return diaryQueries.getMoodDistribution();
  },
}));
