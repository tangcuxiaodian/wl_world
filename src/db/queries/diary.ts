import { db } from '../database';
import type { DiaryEntry, Mood } from '@/types';
import { generateId } from '@/utils/id';
import { formatDate } from '@/utils/date';

export async function createDiaryEntry(
  data: Omit<DiaryEntry, 'id' | 'created_at' | 'updated_at'>
): Promise<string> {
  const id = generateId();
  const now = new Date();
  await db.diary_entries.add({ ...data, id, created_at: now, updated_at: now });
  return id;
}

export async function updateDiaryEntry(
  id: string,
  data: Partial<Omit<DiaryEntry, 'id' | 'created_at'>>
): Promise<void> {
  await db.diary_entries.update(id, { ...data, updated_at: new Date() });
}

export async function deleteDiaryEntry(id: string): Promise<void> {
  await db.diary_entries.delete(id);
}

export async function getDiaryEntry(id: string): Promise<DiaryEntry | undefined> {
  return db.diary_entries.get(id);
}

export async function getEntriesByDate(date: string): Promise<DiaryEntry[]> {
  return db.diary_entries.where('date').equals(date).reverse().sortBy('created_at');
}

export async function getEntriesByMonth(
  year: number,
  month: number
): Promise<DiaryEntry[]> {
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const end = `${year}-${String(month).padStart(2, '0')}-31`;
  return db.diary_entries
    .where('date')
    .between(start, end, true, true)
    .reverse()
    .sortBy('date');
}

export async function getEntriesByMood(mood: Mood): Promise<DiaryEntry[]> {
  return db.diary_entries
    .where('mood')
    .equals(mood)
    .reverse()
    .sortBy('date');
}

export async function getAllEntries(): Promise<DiaryEntry[]> {
  return db.diary_entries.orderBy('date').reverse().toArray();
}

export async function getMoodDistribution(): Promise<{ mood: Mood; count: number }[]> {
  const entries = await db.diary_entries.toArray();
  const distribution: Record<string, number> = {};
  entries.forEach((e) => {
    distribution[e.mood] = (distribution[e.mood] || 0) + 1;
  });
  return (Object.entries(distribution) as [Mood, number][]).map(
    ([mood, count]) => ({ mood, count })
  );
}
