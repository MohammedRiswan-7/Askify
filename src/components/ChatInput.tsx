import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ImagePlus, Mic, Paperclip, Square } from 'lucide-react';
import type {
  EnterKeyBehavior,
  FileAttachment,
  ImageAttachment,
} from '../types/chat';
import { ACCEPTED_DOCUMENT_ACCEPT, fileUploadService } from '../services/fileUploadService';
import { imageAnalysisService } from '../services/imageAnalysisService';
import { AttachmentPreview } from './AttachmentPreview';
import { ImagePreview } from './ImagePreview';

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  attachments: FileAttachment[];
  images: ImageAttachment[];
  onAddAttachments: (files: FileAttachment[]) => void;
  onRemoveAttachment: (id: string) => void;
  onAddImages: (images: ImageAttachment[]) => void;
  onRemoveImage: (id: string) => void;
  onToggleAnalyzeImage: (id: string) => void;
  onSend: () => void;
  onStopGenerating: () => void;
  onOpenVoiceModal: () => void;
  isGenerating: boolean;
  enterKeyBehavior: EnterKeyBehavior;
}

export function ChatInput({
  value,
  onChange,
  attachments,
  images,
  onAddAttachments,
  onRemoveAttachment,
  onAddImages,
  onRemoveImage,
  onToggleAnalyzeImage,
  onSend,
  onStopGenerating,
  onOpenVoiceModal,
  isGenerating,
  enterKeyBehavior,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const canSend =
    !isGenerating &&
    (value.trim().length > 0 || attachments.length > 0 || images.length > 0);

  // Auto-expand textarea height
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const nextHeight = Math.min(el.scrollHeight, 200);
    el.style.height = `${Math.max(nextHeight, 24)}px`;
  }, [value]);

  const showError = (message: string) => {
    setErrorNotice(message);
    window.setTimeout(() => setErrorNotice(null), 3500);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    const valid: FileAttachment[] = [];
    const invalid: string[] = [];

    for (const file of files) {
      if (fileUploadService.isSupportedDocument(file)) {
        valid.push(fileUploadService.toChatAttachment(file));
      } else {
        invalid.push(file.name);
      }
    }

    if (valid.length > 0) {
      onAddAttachments(valid);
    }
    if (invalid.length > 0) {
      showError(
        `Unsupported file format (${invalid.join(', ')}). Allowed: PDF, TXT, CSV, XLS, XLSX, DOCX.`
      );
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    const created: ImageAttachment[] = [];
    for (const file of files) {
      const validationError = imageAnalysisService.validateImage(file);
      if (validationError) {
        showError(validationError);
        continue;
      }
      try {
        const attachment = await imageAnalysisService.createImageAttachment(file, true);
        created.push(attachment);
      } catch {
        showError(`Could not preview "${file.name}".`);
      }
    }

    if (created.length > 0) {
      onAddImages(created);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Enter') return;

    if (enterKeyBehavior === 'send') {
      if (!e.shiftKey) {
        e.preventDefault();
        if (canSend) onSend();
      }
    } else if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      if (canSend) onSend();
    }
  };

  return (
    <div className="shrink-0 bg-app-bg px-3 pb-4 pt-2 sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        {errorNotice && (
          <div className="mb-2 rounded-lg border border-app-border bg-app-card px-3 py-2 text-xs text-app-text">
            {errorNotice}
          </div>
        )}

        <div className="rounded-2xl border border-app-border bg-app-input transition-colors focus-within:border-[#424242]">
          <ImagePreview
            images={images}
            onRemove={onRemoveImage}
            onToggleAnalyze={onToggleAnalyzeImage}
          />
          <AttachmentPreview attachments={attachments} onRemove={onRemoveAttachment} />

          <div className="px-3.5 pt-3 pb-2">
            <textarea
              ref={textareaRef}
              rows={1}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message Cohere..."
              aria-label="Message input"
              className="max-h-[200px] w-full resize-none bg-transparent text-[15px] leading-relaxed text-app-text placeholder:text-app-muted focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between px-2.5 pb-2.5">
            <div className="flex items-center gap-1">
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_DOCUMENT_ACCEPT}
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Attach document"
                title="Attach file (PDF, TXT, CSV, XLS, XLSX, DOCX)"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-app-card-hover hover:text-app-text"
              >
                <Paperclip className="h-4 w-4" />
              </button>

              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                aria-label="Image analysis"
                title="Attach image for analysis"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-app-card-hover hover:text-app-text"
              >
                <ImagePlus className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onOpenVoiceModal}
                aria-label="Voice input"
                title="Voice input"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-app-card-hover hover:text-app-text"
              >
                <Mic className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden text-[11px] text-app-muted sm:inline">
                {enterKeyBehavior === 'send' ? 'Enter to send · Shift+Enter newline' : 'Ctrl+Enter to send'}
              </span>

              {isGenerating ? (
                <button
                  type="button"
                  onClick={onStopGenerating}
                  aria-label="Stop generating"
                  title="Stop generating"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-app-accent text-app-accent-fg transition-opacity hover:opacity-90"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSend}
                  disabled={!canSend}
                  aria-label="Send message"
                  title="Send message"
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition-all ${
                    canSend
                      ? 'bg-app-accent text-app-accent-fg hover:opacity-90'
                      : 'cursor-not-allowed bg-[#292929] text-[#666666]'
                  }`}
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        <p className="mt-2 text-center text-[11px] text-app-muted">
          Frontend UI preview · Connect your Cohere backend endpoint in Settings when ready.
        </p>
      </div>
    </div>
  );
}
