import { db } from '../database';
import type { Document, DocumentCategory } from '@/types';
import { generateId } from '@/utils/id';
import { formatDate } from '@/utils/date';

export async function createDocument(
  data: Omit<Document, 'id' | 'created_at' | 'updated_at'>
): Promise<string> {
  const id = generateId();
  const now = new Date();
  await db.documents.add({ ...data, id, created_at: now, updated_at: now });
  return id;
}

export async function updateDocument(
  id: string,
  data: Partial<Omit<Document, 'id' | 'created_at'>>
): Promise<void> {
  await db.documents.update(id, { ...data, updated_at: new Date() });
}

export async function deleteDocument(id: string): Promise<void> {
  await db.documents.delete(id);
}

export async function getDocument(id: string): Promise<Document | undefined> {
  return db.documents.get(id);
}

export async function getDocumentsByCategory(
  category: DocumentCategory
): Promise<Document[]> {
  return db.documents
    .where('category')
    .equals(category)
    .reverse()
    .sortBy('updated_at');
}

export async function getAllDocuments(): Promise<Document[]> {
  return db.documents.orderBy('updated_at').reverse().toArray();
}

export async function getDocumentCount(): Promise<number> {
  return db.documents.count();
}
