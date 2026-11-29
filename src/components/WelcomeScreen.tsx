import { Sparkles } from 'lucide-react';
import { PromptSuggestions } from './PromptSuggestions';

interface WelcomeScreenProps {
  onSelectPrompt: (prompt: string) => void;
}

export function WelcomeScreen({ onSelectPrompt }: WelcomeScreenProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
      <div className="flex w-full max-w-2xl flex-col items-center text-center">
        <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-app-border bg-app-card text-app-text">
          <Sparkles className="h-5 w-5" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-app-text sm:text-3xl">
          How can I help you today?
        </h1>
        <p className="mt-2 max-w-md text-sm text-app-muted">
          Ask a question, draft content, inspect data, or stage documents and images for your Cohere assistant.
        </p>

        <div className="mt-8 w-full">
          <PromptSuggestions onSelectPrompt={onSelectPrompt} />
        </div>
      </div>
    </div>
  );
}
