// ===== 数据库表行类型 =====

export type Mood = 'happy' | 'calm' | 'sad' | 'anxious' | 'neutral';
export type PodId = 'study' | 'memory' | 'creation' | 'life';
export type AmbientSoundType = 'rain' | 'ocean' | 'forest' | 'cafe' | 'white';
export type DocumentCategory = 'writing' | 'project' | 'note' | 'inspiration';
export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

// ── 元信息表 ──
export interface DBMeta {
  version: number;
  last_backup: string;
}

// ── 专注记录表 ──
export interface FocusSession {
  id: string;
  date: string;
  duration: number;
  goal: string;
  completed: boolean;
  ambient_sound: AmbientSoundType | null;
  created_at: Date;
}

// ── 日记表 ──
export interface DiaryEntry {
  id: string;
  date: string;
  content: string;
  mood: Mood;
  image_paths: string[];
  inspiration_id: string | null;
  ai_summary: string | null;
  ai_sentiment: string | null;
  created_at: Date;
  updated_at: Date;
}

// ── 书籍表 ──
export interface Book {
  id: string;
  title: string;
  author: string;
  total_pages: number;
  current_page: number;
  daily_increment: number;
  added_at: Date;
}

// ── 习惯定义表 ──
export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  created_at: Date;
}

// ── 习惯打卡记录表 ──
export interface HabitLog {
  id: string;
  habit_id: string;
  date: string;
  completed: boolean;
}

// ── 睡眠记录表 ──
export interface SleepLog {
  id: string;
  date: string;
  sleep_time: string;
  wake_time: string;
  duration_minutes: number;
}

// ── 运动记录表 ──
export interface ExerciseLog {
  id: string;
  date: string;
  type: string;
  duration_minutes: number;
  calories: number | null;
}

// ── 创作文档表 ──
export interface Document {
  id: string;
  title: string;
  content: string;
  category: DocumentCategory;
  word_count: number;
  progress: number;
  tags: string[];
  deadline: string | null;
  ai_polished_content: string | null;
  created_at: Date;
  updated_at: Date;
}

// ===== UI 相关类型 =====

export interface PodMeta {
  id: PodId;
  nameZh: string;
  nameEn: string;
  description: string;
  icon: string;
  route: string;
  defaultBackground: string;
}

export interface BackgroundOption {
  id: string;
  name: string;
  src: string;
  podId: PodId | 'home';
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'info' | 'success' | 'error' | 'warning';
}

export interface KanbanColumn {
  id: string;
  title: string;
  cards: KanbanCard[];
}

export interface KanbanCard {
  id: string;
  title: string;
  description: string;
  progress: number;
  deadline: string | null;
}
