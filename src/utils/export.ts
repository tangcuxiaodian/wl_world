import { utils, writeFile } from 'xlsx';
import MarkdownIt from 'markdown-it';
import { db } from '@/db/database';
import type { FocusSession, DiaryEntry, Book, SleepLog, ExerciseLog, Document } from '@/types';

const md = new MarkdownIt();

/** Export all data as Excel spreadsheet */
export async function exportAllToExcel(): Promise<void> {
  const workbook = utils.book_new();

  const addSheet = <T extends object>(name: string, data: T[]) => {
    if (data.length > 0) {
      const ws = utils.json_to_sheet(data);
      utils.book_append_sheet(workbook, ws, name);
    }
  };

  const [focusSessions, diaryEntries, books, habits, habitLogs, sleepLogs, exerciseLogs, documents] = await Promise.all([
    db.focus_sessions.toArray(),
    db.diary_entries.toArray(),
    db.books.toArray(),
    db.habits.toArray(),
    db.habit_logs.toArray(),
    db.sleep_logs.toArray(),
    db.exercise_logs.toArray(),
    db.documents.toArray(),
  ]);

  addSheet('专注记录', focusSessions);
  addSheet('日记', diaryEntries.map((e) => ({ ...e, content: e.content.slice(0, 100) + '...' })));
  addSheet('书籍', books);
  addSheet('习惯', habits);
  addSheet('习惯打卡', habitLogs);
  addSheet('睡眠', sleepLogs);
  addSheet('运动', exerciseLogs);
  addSheet('文档', documents.map((d) => ({ ...d, content: d.content.slice(0, 100) + '...' })));

  writeFile(workbook, `space-os-backup-${new Date().toISOString().split('T')[0]}.xlsx`);
}

/** Export a single diary entry as Markdown */
export function exportEntryAsMarkdown(entry: DiaryEntry): string {
  let markdown = `# ${entry.date} 日记\n\n`;
  markdown += `**情绪**: ${entry.mood}\n\n`;
  markdown += `---\n\n`;

  try {
    const json = JSON.parse(entry.content);
    const text = extractText(json);
    markdown += text;
  } catch {
    markdown += entry.content;
  }

  markdown += `\n\n---\n*导出于 ${new Date().toLocaleString()} · Space OS*`;
  return markdown;
}

/** Export all diary entries for a month as a single Markdown file */
export function exportMonthAsMarkdown(entries: DiaryEntry[], year: number, month: number): string {
  let markdown = `# ${year}年${month}月 日记合集\n\n`;
  markdown += `> 共 ${entries.length} 篇日记\n\n---\n\n`;

  entries.forEach((entry) => {
    markdown += `## ${entry.date}\n\n`;
    markdown += `**情绪**: ${entry.mood}\n\n`;
    try {
      const json = JSON.parse(entry.content);
      markdown += extractText(json);
    } catch {
      markdown += entry.content;
    }
    markdown += `\n\n---\n\n`;
  });

  markdown += `\n*导出于 ${new Date().toLocaleString()} · Space OS*`;
  return markdown;
}

/** Download a string as a file */
export function downloadFile(content: string, filename: string, mimeType: string = 'text/markdown'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Recursively extract plain text from TipTap JSON */
function extractText(node: any): string {
  if (typeof node === 'string') return node;
  if (node.text) return node.text;
  if (node.content && Array.isArray(node.content)) {
    let result = node.content.map(extractText).join('');
    if (node.type === 'paragraph') result += '\n\n';
    if (node.type === 'heading') result = `## ${result}\n\n`;
    if (node.type === 'bulletList' || node.type === 'orderedList') result += '\n';
    if (node.type === 'blockquote') result = `> ${result.replace(/\n\n$/, '')}\n\n`;
    return result;
  }
  return '';
}
