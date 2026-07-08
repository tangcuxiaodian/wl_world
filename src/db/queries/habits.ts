import { db } from '../database';
import type { Habit, HabitLog } from '@/types';
import { generateId } from '@/utils/id';
import { formatDate } from '@/utils/date';

// ── Habit Definition ──
export async function addHabit(
  data: Omit<Habit, 'id' | 'created_at'>
): Promise<string> {
  const id = generateId();
  await db.habits.add({ ...data, id, created_at: new Date() });
  return id;
}

export async function updateHabit(
  id: string,
  data: Partial<Omit<Habit, 'id' | 'created_at'>>
): Promise<void> {
  await db.habits.update(id, data);
}

export async function deleteHabit(id: string): Promise<void> {
  await db.habits.delete(id);
  // cascade delete all logs for this habit
  await db.habit_logs.where('habit_id').equals(id).delete();
}

export async function getAllHabits(): Promise<Habit[]> {
  return db.habits.orderBy('created_at').toArray();
}

// ── Habit Logs ──
export async function toggleHabitLog(
  habitId: string,
  date?: string
): Promise<void> {
  const dateStr = date || formatDate();
  const existing = await db.habit_logs
    .where('[habit_id+date]')
    .equals([habitId, dateStr])
    .first();

  if (existing) {
    await db.habit_logs.delete(existing.id);
  } else {
    await db.habit_logs.add({
      id: generateId(),
      habit_id: habitId,
      date: dateStr,
      completed: true,
    });
  }
}

export async function isHabitCompleted(
  habitId: string,
  date?: string
): Promise<boolean> {
  const dateStr = date || formatDate();
  const log = await db.habit_logs
    .where('[habit_id+date]')
    .equals([habitId, dateStr])
    .first();
  return !!log;
}

export async function getHabitLogsForDate(date: string): Promise<HabitLog[]> {
  return db.habit_logs.where('date').equals(date).toArray();
}

export async function getHabitLogsForMonth(
  habitId: string,
  year: number,
  month: number
): Promise<HabitLog[]> {
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const end = `${year}-${String(month).padStart(2, '0')}-31`;
  return db.habit_logs
    .where('habit_id')
    .equals(habitId)
    .and((log) => log.date >= start && log.date <= end)
    .toArray();
}

/** Calculate consecutive days streak for a habit (pure function, not stored) */
export async function getHabitStreak(habitId: string): Promise<number> {
  const logs = await db.habit_logs
    .where('habit_id')
    .equals(habitId)
    .toArray();

  const completedDays = new Set(logs.filter((l) => l.completed).map((l) => l.date));
  let streak = 0;
  const check = new Date();
  check.setDate(check.getDate() - 1); // Start from yesterday

  while (true) {
    const dateStr = formatDate(check);
    if (completedDays.has(dateStr)) {
      streak++;
      check.setDate(check.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export async function getHabitCompletionRate(days: number = 30): Promise<number> {
  const habits = await db.habits.toArray();
  if (habits.length === 0) return 0;

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const startStr = formatDate(startDate);

  const logs = await db.habit_logs
    .where('date')
    .between(startStr, formatDate(), true, true)
    .toArray();

  const totalPossible = habits.length * days;
  if (totalPossible === 0) return 0;

  const completed = logs.filter((l) => l.completed).length;
  return Math.round((completed / totalPossible) * 100);
}
