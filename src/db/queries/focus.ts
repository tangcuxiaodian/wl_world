import { db } from '../database';
import type { FocusSession } from '@/types';
import { generateId } from '@/utils/id';
import { formatDate, getWeekStart } from '@/utils/date';

export async function addFocusSession(
  data: Omit<FocusSession, 'id' | 'created_at'>
): Promise<string> {
  const id = generateId();
  await db.focus_sessions.add({
    ...data,
    id,
    created_at: new Date(),
  });
  return id;
}

export async function getTodaySessions(): Promise<FocusSession[]> {
  const today = formatDate();
  return db.focus_sessions.where('date').equals(today).toArray();
}

export async function getTodayTotalMinutes(): Promise<number> {
  const sessions = await getTodaySessions();
  return Math.round(sessions.reduce((sum, s) => sum + s.duration / 60, 0));
}

export async function getWeekTotalMinutes(): Promise<number> {
  const weekStart = formatDate(getWeekStart());
  const sessions = await db.focus_sessions
    .where('date')
    .between(weekStart, formatDate(), true, true)
    .toArray();
  return Math.round(sessions.reduce((sum, s) => sum + s.duration / 60, 0));
}

export async function getConsecutiveDays(): Promise<number> {
  const allSessions = await db.focus_sessions
    .orderBy('date')
    .reverse()
    .toArray();

  if (allSessions.length === 0) return 0;

  const daySet = new Set(allSessions.map((s) => s.date));
  const today = formatDate();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatDate(yesterday);

  // Start checking from yesterday (today might still be in progress)
  if (!daySet.has(yesterdayStr) && !daySet.has(today)) return 0;

  let streak = 0;
  const check = new Date();
  check.setDate(check.getDate() - 1); // start from yesterday

  while (true) {
    const dateStr = formatDate(check);
    if (daySet.has(dateStr)) {
      streak++;
      check.setDate(check.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export async function getWeekFocusData(): Promise<{ date: string; minutes: number }[]> {
  const weekStart = getWeekStart();
  const sessions = await db.focus_sessions
    .where('date')
    .between(formatDate(weekStart), formatDate(), true, true)
    .toArray();

  const data: Record<string, number> = {};
  sessions.forEach((s) => {
    data[s.date] = (data[s.date] || 0) + Math.round(s.duration / 60);
  });

  const result: { date: string; minutes: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    const ds = formatDate(d);
    result.push({ date: ds, minutes: data[ds] || 0 });
  }
  return result;
}
