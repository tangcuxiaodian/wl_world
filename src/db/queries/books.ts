import { db } from '../database';
import type { Book } from '@/types';
import { generateId } from '@/utils/id';

export async function addBook(
  data: Omit<Book, 'id' | 'added_at'>
): Promise<string> {
  const id = generateId();
  await db.books.add({ ...data, id, added_at: new Date() });
  return id;
}

export async function updateBookProgress(
  id: string,
  currentPage: number
): Promise<void> {
  const book = await db.books.get(id);
  if (!book) return;

  const increment = currentPage - book.current_page;
  await db.books.update(id, {
    current_page: currentPage,
    daily_increment: book.daily_increment + Math.max(0, increment),
  });
}

export async function updateBook(
  id: string,
  data: Partial<Omit<Book, 'id' | 'added_at'>>
): Promise<void> {
  await db.books.update(id, data);
}

export async function deleteBook(id: string): Promise<void> {
  await db.books.delete(id);
}

export async function getAllBooks(): Promise<Book[]> {
  return db.books.orderBy('added_at').reverse().toArray();
}

export async function getBook(id: string): Promise<Book | undefined> {
  return db.books.get(id);
}
