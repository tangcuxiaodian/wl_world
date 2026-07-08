import { create } from 'zustand';
import type { Document, DocumentCategory } from '@/types';
import * as docQueries from '@/db/queries/documents';

interface CreationState {
  documents: Document[];
  selectedDocument: Document | null;
  docsLoaded: boolean;

  loadDocuments: (category?: DocumentCategory) => Promise<void>;
  setSelectedDocument: (doc: Document | null) => void;
  createDocument: (data: Omit<Document, 'id' | 'created_at' | 'updated_at'>) => Promise<string>;
  updateDocument: (id: string, data: Partial<Omit<Document, 'id' | 'created_at'>>) => Promise<void>;
  deleteDocument: (id: string) => Promise<void>;
  getDocumentCount: () => Promise<number>;
}

export const useCreationStore = create<CreationState>((set, get) => ({
  documents: [],
  selectedDocument: null,
  docsLoaded: false,

  loadDocuments: async (category) => {
    let docs: Document[];
    if (category) {
      docs = await docQueries.getDocumentsByCategory(category);
    } else {
      docs = await docQueries.getAllDocuments();
    }
    set({ documents: docs, docsLoaded: true });
  },
  setSelectedDocument: (doc) => set({ selectedDocument: doc }),
  createDocument: async (data) => {
    const id = await docQueries.createDocument(data);
    await get().loadDocuments();
    return id;
  },
  updateDocument: async (id, data) => {
    await docQueries.updateDocument(id, data);
    await get().loadDocuments();
    const selected = get().selectedDocument;
    if (selected?.id === id) {
      const updated = await docQueries.getDocument(id);
      if (updated) set({ selectedDocument: updated });
    }
  },
  deleteDocument: async (id) => {
    await docQueries.deleteDocument(id);
    set({ selectedDocument: null });
    await get().loadDocuments();
  },
  getDocumentCount: async () => {
    return docQueries.getDocumentCount();
  },
}));
