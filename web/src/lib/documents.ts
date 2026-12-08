import { randomUUID } from 'node:crypto';
import path from 'node:path';

export const MAX_DOCUMENT_BYTES = 2 * 1024 * 1024;

// Matches the Laravel upload rules. The content type comes from this map, never from the client's MIME header.
const CONTENT_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  txt: 'text/plain; charset=utf-8',
};

function extensionOf(fileName: string): string {
  return path.extname(fileName).slice(1).toLowerCase();
}

export function validateDocumentFile(file: File): string | null {
  if (!Object.hasOwn(CONTENT_TYPES, extensionOf(file.name))) return 'Unsupported file type';
  if (file.size === 0) return 'File is empty';
  if (file.size > MAX_DOCUMENT_BYTES) return 'File is larger than 2 MB';
  return null;
}

export function contentTypeFor(fileName: string): string {
  return CONTENT_TYPES[extensionOf(fileName)] ?? 'application/octet-stream';
}

function safeFileName(fileName: string): string {
  return path.basename(fileName).replace(/[^A-Za-z0-9._-]/g, '_').slice(-120);
}

// Each upload gets its own folder, so names can't collide and the original name stays readable.
export function buildDocumentPathname(taskId: number, fileName: string): string {
  return `tasks/${taskId}/${randomUUID()}/${safeFileName(fileName)}`;
}

export function documentName(pathname: string): string {
  return path.posix.basename(pathname);
}
