import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  RefreshCw,
  Share2,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ChatMessage, FeedbackState } from '../types/chat';
import { MarkdownRenderer } from './MarkdownRenderer';
import { voiceService } from '../services/voiceService';

interface AssistantMessageProps {
  message: ChatMessage;
  isStreaming?: boolean;
  onStopGenerating?: () => void;
  onRegenerate: (messageId: string) => void;
  onFeedback: (messageId: string, feedback: FeedbackState) => void;
}

export function AssistantMessage({
  message,
  isStreaming = false,
  onStopGenerating,
  onRegenerate,
  onFeedback,
}: AssistantMessageProps) {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Cohere Chat Response',
          text: message.content,
        });
        return;
      } catch {
        // User canceled or share unsupported; fall back to copy
      }
    }
    try {
      await navigator.clipboard.writeText(message.content);
      setShared(true);
      window.setTimeout(() => setShared(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleReadAloud = () => {
    if (isSpeaking) {
      voiceService.stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    const plainText = message.content.replace(/[`*_>#-]/g, ' ').replace(/\s+/g, ' ').trim();
    const started = voiceService.speakText(plainText, () => setIsSpeaking(false));
    if (started) {
      setIsSpeaking(true);
      setSpeechNotice(null);
    } else {
      setSpeechNotice('Read aloud will be available via backend TTS integration.');
      window.setTimeout(() => setSpeechNotice(null), 2400);
    }
  };

  const toggleFeedback = (target: 'like' | 'dislike') => {
    const next: FeedbackState = message.feedback === target ? null : target;
    onFeedback(message.id, next);
  };

  return (
    <div className="group flex items-start gap-3.5">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-app-border bg-app-card text-app-text">
        {message.isError ? (
          <AlertCircle className="h-3.5 w-3.5 text-app-muted" />
        ) : (
          <Sparkles className="h-3.5 w-3.5" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        {message.isError ? (
          <div className="rounded-xl border border-app-border bg-app-card p-3.5 text-sm text-app-text">
            <p className="font-medium">Unable to generate response</p>
            <p className="mt-1 text-xs text-app-muted">{message.content}</p>
            <button
              type="button"
              onClick={() => onRegenerate(message.id)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-app-border bg-app-input px-3 py-1.5 text-xs font-medium text-app-text transition-colors hover:bg-app-card-hover"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        ) : (
          <MarkdownRenderer content={message.content} />
        )}

        {/* Stop generating button during active stream */}
        {isStreaming && onStopGenerating && (
          <div className="mt-3">
            <button
              type="button"
              onClick={onStopGenerating}
              className="inline-flex items-center gap-1.5 rounded-lg border border-app-border bg-app-card px-2.5 py-1 text-xs font-medium text-app-muted transition-colors hover:border-[#3d3d3d] hover:text-app-text"
            >
              <Square className="h-3 w-3 fill-current" />
              Stop Generating
            </button>
          </div>
        )}

        {/* Subtle response action toolbar (visible on hover / focus / feedback active) */}
        {!isStreaming && !message.isError && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1 opacity-100 transition-opacity duration-150 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <ActionButton
              onClick={handleCopy}
              label={copied ? 'Copied' : 'Copy response'}
              active={copied}
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            </ActionButton>

            <ActionButton
              onClick={() => onRegenerate(message.id)}
              label="Regenerate response"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </ActionButton>

            <ActionButton
              onClick={() => toggleFeedback('like')}
              label="Like response"
              active={message.feedback === 'like'}
            >
              <ThumbsUp className="h-3.5 w-3.5" />
            </ActionButton>

            <ActionButton
              onClick={() => toggleFeedback('dislike')}
              label="Dislike response"
              active={message.feedback === 'dislike'}
            >
              <ThumbsDown className="h-3.5 w-3.5" />
            </ActionButton>

            <ActionButton
              onClick={handleShare}
              label={shared ? 'Copied to share' : 'Share response'}
              active={shared}
            >
              {shared ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
            </ActionButton>

            <ActionButton
              onClick={handleReadAloud}
              label={isSpeaking ? 'Stop reading aloud' : 'Read aloud'}
              active={isSpeaking}
            >
              {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </ActionButton>

            {speechNotice && (
              <span className="ml-2 text-[11px] text-app-muted">{speechNotice}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

interface ActionButtonProps {
  onClick: () => void;
  label: string;
  active?: boolean;
  children: React.ReactNode;
}

function ActionButton({ onClick, label, active = false, children }: ActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
        active
          ? 'bg-app-card-hover text-app-text'
          : 'text-app-muted hover:bg-app-card-hover hover:text-app-text'
      }`}
    >
      {children}
    </button>
  );
}
