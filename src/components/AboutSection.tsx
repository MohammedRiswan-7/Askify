import { Sparkles } from 'lucide-react';

interface AboutSectionProps {
  isBackendConfigured: boolean;
}

export function AboutSection({ isBackendConfigured }: AboutSectionProps) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-base font-semibold text-app-text">About</h3>
        <p className="mt-1 text-xs text-app-muted">
          Application metadata and backend integration status.
        </p>
      </div>

      <div className="flex items-center gap-3.5 rounded-2xl border border-app-border bg-app-card p-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-app-border bg-app-input text-app-text">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-app-text">Askify</p>
          <p className="text-xs text-app-muted">
            Minimalist AI assistant interface built for Cohere-powered backends.
          </p>
        </div>
      </div>

      <dl className="divide-y divide-app-border rounded-2xl border border-app-border bg-app-card text-xs">
        <div className="flex items-center justify-between px-4 py-3">
          <dt className="text-app-muted">Application name</dt>
          <dd className="font-medium text-app-text">Askify </dd>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <dt className="text-app-muted">AI model</dt>
          <dd className="font-medium text-app-text">Cohere</dd>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <dt className="text-app-muted">Application version</dt>
          <dd className="font-mono text-app-text">1.0.0</dd>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <dt className="text-app-muted">Backend status</dt>
          <dd className="font-medium text-app-text">
            {isBackendConfigured ? 'Endpoint configured' : 'Frontend preview mode'}
          </dd>
        </div>
      </dl>

      <div className="rounded-xl border border-app-border bg-app-card p-4 text-xs leading-relaxed text-app-muted">
        Cohere Chat provides a clean, responsive workspace for conversational AI, multimodal image staging, voice interaction, and document retrieval preparation without exposing API keys in client code.
      </div>
    </div>
  );
}
