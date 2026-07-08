import { create } from 'zustand';
import type { Habit, HabitLog, Book, SleepLog, ExerciseLog } from '@/types';
import * as habitQueries from '@/db/queries/habits';
import * as bookQueries from '@/db/queries/books';
import * as sleepQueries from '@/db/queries/sleep';
import * as exerciseQueries from '@/db/queries/exercise';

interface LifeState {
  // Habits
  habits: Habit[];
  habitLogsToday: HabitLog[];
  habitsLoaded: boolean;

  // Books
  books: Book[];
  booksLoaded: boolean;

  // Sleep
  sleepLogs: SleepLog[];
  sleepLoaded: boolean;

  // Exercise
  exerciseLogs: ExerciseLog[];
  exerciseLoaded: boolean;

  // Habit actions
  loadHabits: () => Promise<void>;
  addHabit: (data: Omit<Habit, 'id' | 'created_at'>) => Promise<string>;
  updateHabit: (id: string, data: Partial<Omit<Habit, 'id' | 'created_at'>>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleHabitToday: (habitId: string) => Promise<void>;
  getStreak: (habitId: string) => Promise<number>;

  // Book actions
  loadBooks: () => Promise<void>;
  addBook: (data: Omit<Book, 'id' | 'added_at'>) => Promise<string>;
  updateBook: (id: string, data: Partial<Omit<Book, 'id' | 'added_at'>>) => Promise<void>;
  updateBookProgress: (id: string, currentPage: number) => Promise<void>;
  deleteBook: (id: string) => Promise<void>;

  // Sleep actions
  loadSleepLogs: (days?: number) => Promise<void>;
  addSleepLog: (sleepTime: string, wakeTime: string) => Promise<void>;
  deleteSleepLog: (id: string) => Promise<void>;

  // Exercise actions
  loadExerciseLogs: (days?: number) => Promise<void>;
  addExerciseLog: (data: Omit<ExerciseLog, 'id' | 'date'>) => Promise<void>;
  deleteExerciseLog: (id: string) => Promise<void>;
}

export const useLifeStore = create<LifeState>((set, get) => ({
  habits: [],
  habitLogsToday: [],
  habitsLoaded: false,
  books: [],
  booksLoaded: false,
  sleepLogs: [],
  sleepLoaded: false,
  exerciseLogs: [],
  exerciseLoaded: false,

  // ── Habits ──
  loadHabits: async () => {
    const habits = await habitQueries.getAllHabits();
    const today = new Date().toISOString().split('T')[0];
    const habitLogsToday = await habitQueries.getHabitLogsForDate(today);
    set({ habits, habitLogsToday, habitsLoaded: true });
  },
  addHabit: async (data) => {
    const id = await habitQueries.addHabit(data);
    await get().loadHabits();
    return id;
  },
  updateHabit: async (id, data) => {
    await habitQueries.updateHabit(id, data);
    await get().loadHabits();
  },
  deleteHabit: async (id) => {
    await habitQueries.deleteHabit(id);
    await get().loadHabits();
  },
  toggleHabitToday: async (habitId) => {
    await habitQueries.toggleHabitLog(habitId);
    const today = new Date().toISOString().split('T')[0];
    const habitLogsToday = await habitQueries.getHabitLogsForDate(today);
    set({ habitLogsToday });
  },
  getStreak: async (habitId) => {
    return habitQueries.getHabitStreak(habitId);
  },

  // ── Books ──
  loadBooks: async () => {
    const books = await bookQueries.getAllBooks();
    set({ books, booksLoaded: true });
  },
  addBook: async (data) => {
    const id = await bookQueries.addBook(data);
    await get().loadBooks();
    return id;
  },
  updateBook: async (id, data) => {
    await bookQueries.updateBook(id, data);
    await get().loadBooks();
  },
  updateBookProgress: async (id, currentPage) => {
    await bookQueries.updateBookProgress(id, currentPage);
    await get().loadBooks();
  },
  deleteBook: async (id) => {
    await bookQueries.deleteBook(id);
    await get().loadBooks();
  },

  // ── Sleep ──
  loadSleepLogs: async (days = 30) => {
    const sleepLogs = await sleepQueries.getSleepLogs(days);
    set({ sleepLogs, sleepLoaded: true });
  },
  addSleepLog: async (sleepTime, wakeTime) => {
    await sleepQueries.addSleepLog(sleepTime, wakeTime);
    await get().loadSleepLogs();
  },
  deleteSleepLog: async (id) => {
    await sleepQueries.deleteSleepLog(id);
    await get().loadSleepLogs();
  },

  // ── Exercise ──
  loadExerciseLogs: async (days = 30) => {
    const exerciseLogs = await exerciseQueries.getExerciseLogs(days);
    set({ exerciseLogs, exerciseLoaded: true });
  },
  addExerciseLog: async (data) => {
    await exerciseQueries.addExerciseLog(data);
    await get().loadExerciseLogs();
  },
  deleteExerciseLog: async (id) => {
    await exerciseQueries.deleteExerciseLog(id);
    await get().loadExerciseLogs();
  },
}));
