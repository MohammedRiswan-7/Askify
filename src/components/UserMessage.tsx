import { useState } from 'react';
import { Check, Copy, FileText, ScanSearch, X } from 'lucide-react';
import type { ChatMessage } from '../types/chat';
import { formatFileSize } from '../utils/formatters';

interface UserMessageProps {
  message: ChatMessage;
}

export function UserMessage({ message }: UserMessageProps) {
  const [copied, setCopied] = useState(false);
  const [zoomedImageUrl, setZoomedImageUrl] = useState<string | null>(null);

  const handleCopy = async () => {
    if (!message.content) return;
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <>
      <div className="group flex flex-col items-end gap-2">
        {/* Image attachments */}
        {message.images && message.images.length > 0 && (
          <div className="flex max-w-[85%] flex-wrap justify-end gap-2 sm:max-w-[75%]">
            {message.images.map((img) => (
              <div
                key={img.id}
                className="overflow-hidden rounded-xl border border-app-border bg-app-card"
              >
                <button
                  type="button"
                  onClick={() => setZoomedImageUrl(img.previewUrl)}
                  className="block focus:outline-none"
                  title="View full image"
                >
                  <img
                    src={img.previewUrl}
                    alt={img.name}
                    className="max-h-56 max-w-[260px] object-cover transition-opacity hover:opacity-90"
                  />
                </button>
                <div className="flex items-center justify-between gap-2 border-t border-app-border px-2.5 py-1.5 text-[11px] text-app-muted">
                  <span className="max-w-[140px] truncate">{img.name}</span>
                  {img.analyzeRequested && (
                    <span className="inline-flex items-center gap-1 rounded bg-app-input px-1.5 py-0.5 text-[10px] text-app-text">
                      <ScanSearch className="h-3 w-3" />
                      Image analysis
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Document attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="flex max-w-[85%] flex-wrap justify-end gap-1.5 sm:max-w-[75%]">
            {message.attachments.map((file) => (
              <div
                key={file.id}
                className="flex items-center gap-2 rounded-lg border border-app-border bg-app-card px-2.5 py-1.5 text-xs"
              >
                <FileText className="h-3.5 w-3.5 shrink-0 text-app-muted" />
                <span className="max-w-[180px] truncate font-medium text-app-text">
                  {file.name}
                </span>
                <span className="text-[11px] text-app-muted">
                  {file.extension} · {formatFileSize(file.size)}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Text bubble */}
        {message.content && (
          <div className="flex max-w-[85%] items-end gap-2 sm:max-w-[75%]">
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy message"
              title="Copy message"
              className="mb-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-app-muted opacity-0 transition-opacity hover:bg-app-card-hover hover:text-app-text group-hover:opacity-100 focus:opacity-100"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-app-text" /> : <Copy className="h-3.5 w-3.5" />}
            </button>

            <div className="rounded-2xl rounded-br-sm border border-app-border bg-app-input px-4 py-2.5 text-[15px] leading-relaxed text-app-text">
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            </div>
          </div>
        )}
      </div>

      {/* Lightbox preview */}
      {zoomedImageUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setZoomedImageUrl(null)}
        >
          <button
            type="button"
            onClick={() => setZoomedImageUrl(null)}
            aria-label="Close image preview"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-app-border bg-app-card text-app-text hover:bg-app-card-hover"
          >
            <X className="h-4 w-4" />
          </button>
          <img
            src={zoomedImageUrl}
            alt="Zoomed attachment"
            className="max-h-[85vh] max-w-[90vw] rounded-xl border border-app-border object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
