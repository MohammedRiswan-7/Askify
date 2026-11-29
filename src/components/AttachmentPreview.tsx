import { FileText, X } from 'lucide-react';
import type { FileAttachment } from '../types/chat';
import { formatFileSize } from '../utils/formatters';

interface AttachmentPreviewProps {
  attachments: FileAttachment[];
  onRemove: (id: string) => void;
}

export function AttachmentPreview({ attachments, onRemove }: AttachmentPreviewProps) {
  if (attachments.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 px-3 pt-3">
      {attachments.map((file) => (
        <div
          key={file.id}
          className="flex items-center gap-2 rounded-lg border border-app-border bg-app-card px-2.5 py-1.5 text-xs"
        >
          <FileText className="h-3.5 w-3.5 shrink-0 text-app-muted" />
          <div className="flex min-w-0 flex-col">
            <span className="max-w-[160px] truncate font-medium text-app-text">
              {file.name}
            </span>
            <span className="text-[10px] text-app-muted">
              {file.extension} · {formatFileSize(file.size)} · Local only
            </span>
          </div>
          <button
            type="button"
            onClick={() => onRemove(file.id)}
            aria-label={`Remove ${file.name}`}
            className="ml-1 flex h-5 w-5 items-center justify-center rounded text-app-muted transition-colors hover:bg-app-card-hover hover:text-app-text"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
