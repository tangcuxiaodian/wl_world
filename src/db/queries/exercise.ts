import { db } from '../database';
import type { ExerciseLog } from '@/types';
import { generateId } from '@/utils/id';
import { formatDate } from '@/utils/date';

export async function addExerciseLog(
  data: Omit<ExerciseLog, 'id' | 'date'>
): Promise<string> {
  const id = generateId();
  await db.exercise_logs.add({ ...data, id, date: formatDate() });
  return id;
}

export async function getExerciseLogs(
  days: number = 30
): Promise<ExerciseLog[]> {
  const start = new Date();
  start.setDate(start.getDate() - days);
  return db.exercise_logs
    .where('date')
    .between(formatDate(start), formatDate(), true, true)
    .reverse()
    .sortBy('date');
}

export async function deleteExerciseLog(id: string): Promise<void> {
  await db.exercise_logs.delete(id);
}

export async function getWeekExerciseStats(): Promise<{
  totalMinutes: number;
  totalCalories: number;
}> {
  const logs = await getExerciseLogs(7);
  return {
    totalMinutes: logs.reduce((s, l) => s + l.duration_minutes, 0),
    totalCalories: logs.reduce((s, l) => s + (l.calories || 0), 0),
  };
}
