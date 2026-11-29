import { useEffect, useRef } from 'react';
import type { ChatMessage, FeedbackState } from '../types/chat';
import { AssistantMessage } from './AssistantMessage';
import { ThinkingIndicator } from './ThinkingIndicator';
import { UserMessage } from './UserMessage';

interface ChatMessagesProps {
  messages: ChatMessage[];
  isThinking: boolean;
  streamingMessageId: string | null;
  autoScroll: boolean;
  compactSpacing: boolean;
  onStopGenerating: () => void;
  onRegenerate: (messageId: string) => void;
  onFeedback: (messageId: string, feedback: FeedbackState) => void;
}

export function ChatMessages({
  messages,
  isThinking,
  streamingMessageId,
  autoScroll,
  compactSpacing,
  onStopGenerating,
  onRegenerate,
  onFeedback,
}: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!autoScroll) return;
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isThinking, autoScroll]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
      <div
        className={`mx-auto flex w-full max-w-3xl flex-col ${
          compactSpacing ? 'gap-4' : 'gap-6'
        }`}
      >
        {messages.map((message) =>
          message.role === 'user' ? (
            <UserMessage key={message.id} message={message} />
          ) : (
            <AssistantMessage
              key={message.id}
              message={message}
              isStreaming={streamingMessageId === message.id}
              onStopGenerating={onStopGenerating}
              onRegenerate={onRegenerate}
              onFeedback={onFeedback}
            />
          )
        )}

        {isThinking && <ThinkingIndicator onStop={onStopGenerating} />}

        <div ref={bottomRef} className="h-2" />
      </div>
    </div>
  );
}
