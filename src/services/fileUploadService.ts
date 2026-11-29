import type { FileAttachment, UploadedDocument } from '../types/chat';
import { generateId, getFileExtension } from '../utils/formatters';

export const ACCEPTED_DOCUMENT_EXTENSIONS = ['PDF', 'TXT', 'CSV', 'XLS', 'XLSX', 'DOCX'] as const;
export const ACCEPTED_DOCUMENT_ACCEPT = '.pdf,.txt,.csv,.xls,.xlsx,.docx';

const DOCUMENTS_STORAGE_KEY = 'cohere_chat_staged_documents_v1';

export const fileUploadService = {
  isSupportedDocument(file: File): boolean {
    const ext = getFileExtension(file.name);
    return (ACCEPTED_DOCUMENT_EXTENSIONS as readonly string[]).includes(ext);
  },

  toChatAttachment(file: File): FileAttachment {
    return {
      id: generateId('att'),
      name: file.name,
      size: file.size,
      type: file.type || 'application/octet-stream',
      extension: getFileExtension(file.name),
    };
  },

  createDocumentEntry(file: File): UploadedDocument {
    return {
      id: generateId('doc'),
      name: file.name,
      size: file.size,
      type: file.type || 'application/octet-stream',
      extension: getFileExtension(file.name),
      progress: 0,
      status: 'staging',
      addedAt: Date.now(),
    };
  },

  loadDocuments(): UploadedDocument[] {
    try {
      const raw = localStorage.getItem(DOCUMENTS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as UploadedDocument[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveDocuments(docs: UploadedDocument[]): void {
    try {
      localStorage.setItem(DOCUMENTS_STORAGE_KEY, JSON.stringify(docs));
    } catch {
      // Ignore storage errors
    }
  },

  /**
   * Simulates local staging progress in the browser.
   * Replace with multipart/form-data upload to the Cohere RAG backend when connected.
   */
  stageDocumentLocally(
    docId: string,
    onProgress: (id: string, progress: number, done: boolean) => void
  ): () => void {
    let progress = 15;
    onProgress(docId, progress, false);

    const interval = window.setInterval(() => {
      progress = Math.min(100, progress + 25);
      const done = progress >= 100;
      onProgress(docId, progress, done);
      if (done) {
        window.clearInterval(interval);
      }
    }, 180);

    return () => window.clearInterval(interval);
  },
};
