import { Sparkles, Square } from 'lucide-react';

interface ThinkingIndicatorProps {
  onStop?: () => void;
  showStopButton?: boolean;
}

export function ThinkingIndicator({ onStop, showStopButton = true }: ThinkingIndicatorProps) {
  return (
    <div className="flex items-start gap-3.5 py-2" role="status" aria-live="polite">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-app-border bg-app-card text-app-text">
        <Sparkles className="h-3.5 w-3.5" />
      </div>

      <div className="flex flex-col gap-2 pt-1">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="animate-thinking-dot-1 h-1.5 w-1.5 rounded-full bg-app-text" />
            <span className="animate-thinking-dot-2 h-1.5 w-1.5 rounded-full bg-app-text" />
            <span className="animate-thinking-dot-3 h-1.5 w-1.5 rounded-full bg-app-text" />
          </div>
          <span className="text-xs font-medium text-app-muted">Thinking...</span>
        </div>

        {showStopButton && onStop && (
          <div>
            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center gap-1.5 rounded-lg border border-app-border bg-app-card px-2.5 py-1 text-xs font-medium text-app-muted transition-colors hover:border-[#3d3d3d] hover:text-app-text"
            >
              <Square className="h-3 w-3 fill-current" />
              Stop Generating
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
