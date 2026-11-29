import { ScanSearch, X } from 'lucide-react';
import type { ImageAttachment } from '../types/chat';
import { formatFileSize } from '../utils/formatters';

interface ImagePreviewProps {
  images: ImageAttachment[];
  onRemove: (id: string) => void;
  onToggleAnalyze: (id: string) => void;
}

export function ImagePreview({ images, onRemove, onToggleAnalyze }: ImagePreviewProps) {
  if (images.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2.5 px-3 pt-3">
      {images.map((image) => (
        <div
          key={image.id}
          className="group relative flex items-center gap-2.5 rounded-xl border border-app-border bg-app-card p-2 pr-8"
        >
          <img
            src={image.previewUrl}
            alt={image.name}
            className="h-12 w-12 shrink-0 rounded-lg border border-app-border object-cover"
          />

          <div className="flex min-w-0 flex-col gap-1">
            <span className="max-w-[140px] truncate text-xs font-medium text-app-text">
              {image.name}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-app-muted">{formatFileSize(image.size)}</span>
              <button
                type="button"
                onClick={() => onToggleAnalyze(image.id)}
                className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                  image.analyzeRequested
                    ? 'border-app-accent bg-app-accent text-app-accent-fg'
                    : 'border-app-border bg-app-input text-app-muted hover:text-app-text'
                }`}
                title="Mark image for backend image analysis"
              >
                <ScanSearch className="h-2.5 w-2.5" />
                {image.analyzeRequested ? 'Analyze image: On' : 'Analyze image'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onRemove(image.id)}
            aria-label={`Remove ${image.name}`}
            className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-app-input text-app-muted transition-colors hover:bg-app-card-hover hover:text-app-text"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      ))}
    </div>
  );
}
