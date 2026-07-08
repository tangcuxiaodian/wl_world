import Dexie, { type Table } from 'dexie';
import type {
  DBMeta, FocusSession, DiaryEntry, Book,
  Habit, HabitLog, SleepLog, ExerciseLog, Document,
} from '@/types';

export class SpaceOSDB extends Dexie {
  db_meta!: Table<DBMeta>;
  focus_sessions!: Table<FocusSession>;
  diary_entries!: Table<DiaryEntry>;
  books!: Table<Book>;
  habits!: Table<Habit>;
  habit_logs!: Table<HabitLog>;
  sleep_logs!: Table<SleepLog>;
  exercise_logs!: Table<ExerciseLog>;
  documents!: Table<Document>;

  constructor() {
    super('spaceos');

    this.version(1).stores({
      db_meta: 'version',
      focus_sessions: 'id, date, created_at',
      diary_entries: 'id, date, mood, created_at, updated_at',
      books: 'id, added_at',
      habits: 'id, created_at',
      habit_logs: 'id, habit_id, date, [habit_id+date]',
      sleep_logs: 'id, date',
      exercise_logs: 'id, date',
      documents: 'id, category, created_at, updated_at, *tags',
    });
  }
}

export const db = new SpaceOSDB();
