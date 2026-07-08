import { db } from '../database';
import type { SleepLog } from '@/types';
import { generateId } from '@/utils/id';
import { formatDate } from '@/utils/date';

export function calcSleepDuration(sleepTime: string, wakeTime: string): number {
  const [sh, sm] = sleepTime.split(':').map(Number);
  const [wh, wm] = wakeTime.split(':').map(Number);
  let minutes = wh * 60 + wm - (sh * 60 + sm);
  if (minutes < 0) minutes += 24 * 60; // crossed midnight
  return minutes;
}

export async function addSleepLog(
  sleepTime: string,
  wakeTime: string,
  date?: string
): Promise<string> {
  const id = generateId();
  const durationMinutes = calcSleepDuration(sleepTime, wakeTime);
  await db.sleep_logs.add({
    id,
    date: date || formatDate(),
    sleep_time: sleepTime,
    wake_time: wakeTime,
    duration_minutes: durationMinutes,
  });
  return id;
}

export async function getSleepLogs(
  days: number = 30
): Promise<SleepLog[]> {
  const start = new Date();
  start.setDate(start.getDate() - days);
  return db.sleep_logs
    .where('date')
    .between(formatDate(start), formatDate(), true, true)
    .reverse()
    .sortBy('date');
}

export async function deleteSleepLog(id: string): Promise<void> {
  await db.sleep_logs.delete(id);
}

export async function getSleepWeeklyTrend(): Promise<{ date: string; hours: number }[]> {
  const logs = await getSleepLogs(7);
  return logs.map((l) => ({
    date: l.date,
    hours: Math.round((l.duration_minutes / 60) * 10) / 10,
  }));
}
