import { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, FileText, Trash2, UploadCloud } from 'lucide-react';
import type { UploadedDocument } from '../types/chat';
import {
  ACCEPTED_DOCUMENT_ACCEPT,
  ACCEPTED_DOCUMENT_EXTENSIONS,
  fileUploadService,
} from '../services/fileUploadService';
import { formatFileSize } from '../utils/formatters';

interface DataManagementProps {
  documents: UploadedDocument[];
  onAddDocuments: (files: File[]) => void;
  onRemoveDocument: (id: string) => void;
}

export function DataManagement({
  documents,
  onAddDocuments,
  onRemoveDocument,
}: DataManagementProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const processFiles = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    const files = Array.from(incoming);
    const valid: File[] = [];
    const rejected: string[] = [];

    for (const file of files) {
      if (fileUploadService.isSupportedDocument(file)) {
        valid.push(file);
      } else {
        rejected.push(file.name);
      }
    }

    if (rejected.length > 0) {
      setErrorNotice(
        `Unsupported format: ${rejected.join(', ')}. Supported types: ${ACCEPTED_DOCUMENT_EXTENSIONS.join(', ')}.`
      );
    } else {
      setErrorNotice(null);
    }

    if (valid.length > 0) {
      onAddDocuments(valid);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h3 className="text-base font-semibold text-app-text">My Data</h3>
        <p className="mt-1 text-xs text-app-muted">
          Stage documents locally for future Cohere knowledge base and retrieval integration.
        </p>
      </div>

      {/* Honest frontend-only notice */}
      <div className="rounded-xl border border-app-border bg-app-card px-3.5 py-2.5 text-xs text-app-muted">
        Files added here are staged in local browser state for UI preview. Permanent upload and vector indexing require connecting your backend storage service.
      </div>

      {/* Drag and drop upload zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          processFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-8 text-center transition-colors ${
          isDragging
            ? 'border-app-accent bg-app-card-hover'
            : 'border-app-border bg-app-card hover:border-[#444444] hover:bg-app-card-hover'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_DOCUMENT_ACCEPT}
          multiple
          onChange={(e) => {
            processFiles(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />

        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-app-border bg-app-input text-app-text">
          <UploadCloud className="h-5 w-5" />
        </div>
        <p className="text-sm font-medium text-app-text">
          Drop files here or click to browse
        </p>
        <p className="mt-1 text-xs text-app-muted">
          Supported formats: {ACCEPTED_DOCUMENT_EXTENSIONS.join(', ')}
        </p>
      </div>

      {errorNotice && (
        <div className="flex items-start gap-2 rounded-xl border border-app-border bg-app-card p-3 text-xs text-app-text">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-app-muted" />
          <span>{errorNotice}</span>
        </div>
      )}

      {/* Uploaded / staged documents list */}
      <div className="border-t border-app-border pt-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-medium text-app-text">
            Staged Documents ({documents.length})
          </p>
        </div>

        {documents.length === 0 ? (
          <div className="rounded-xl border border-app-border bg-app-card px-4 py-8 text-center">
            <p className="text-xs font-medium text-app-text">No documents staged yet</p>
            <p className="mt-1 text-[11px] text-app-muted">
              Select PDF, TXT, CSV, XLS, XLSX, or DOCX files above to preview them here.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col gap-2 rounded-xl border border-app-border bg-app-card p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-app-border bg-app-input text-app-muted">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-app-text">{doc.name}</p>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-app-muted">
                        <span className="rounded bg-app-input px-1.5 py-0.5 font-mono text-[10px] text-app-text">
                          {doc.extension}
                        </span>
                        <span>{formatFileSize(doc.size)}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          {doc.status === 'staged' ? (
                            <>
                              <CheckCircle2 className="h-3 w-3 text-app-text" />
                              Staged locally
                            </>
                          ) : (
                            `Staging ${doc.progress}%`
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveDocument(doc.id)}
                    aria-label={`Remove ${doc.name}`}
                    title="Remove file"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-app-card-hover hover:text-app-text"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Upload / staging progress UI */}
                <div className="h-1 w-full overflow-hidden rounded-full bg-app-input">
                  <div
                    className="h-full rounded-full bg-app-accent transition-all duration-200"
                    style={{ width: `${doc.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
