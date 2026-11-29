import { BarChart3, BookOpen, Lightbulb, PenLine } from 'lucide-react';

export interface PromptSuggestionItem {
  id: string;
  title: string;
  subtitle: string;
  prompt: string;
  icon: 'explain' | 'write' | 'analyze' | 'ideas';
}

const SUGGESTIONS: PromptSuggestionItem[] = [
  {
    id: 'explain',
    title: 'Explain something to me.',
    subtitle: 'Break down complex topics into clear steps',
    prompt: 'Explain how transformer attention works in simple, intuitive terms.',
    icon: 'explain',
  },
  {
    id: 'write',
    title: 'Help me write something.',
    subtitle: 'Draft emails, docs, or polished copy',
    prompt: 'Help me write a concise, professional project status update for stakeholders.',
    icon: 'write',
  },
  {
    id: 'analyze',
    title: 'Analyze my data.',
    subtitle: 'Find patterns, insights, and summaries',
    prompt: 'Help me analyze key trends and anomalies in a quarterly metrics dataset.',
    icon: 'analyze',
  },
  {
    id: 'ideas',
    title: 'Generate creative ideas.',
    subtitle: 'Brainstorm concepts, angles, or solutions',
    prompt: 'Generate five original product feature ideas for a developer productivity tool.',
    icon: 'ideas',
  },
];

function SuggestionIcon({ kind }: { kind: PromptSuggestionItem['icon'] }) {
  const cls = 'h-4 w-4 text-app-muted transition-colors group-hover:text-app-text';
  switch (kind) {
    case 'explain':
      return <BookOpen className={cls} />;
    case 'write':
      return <PenLine className={cls} />;
    case 'analyze':
      return <BarChart3 className={cls} />;
    case 'ideas':
      return <Lightbulb className={cls} />;
  }
}

interface PromptSuggestionsProps {
  onSelectPrompt: (prompt: string) => void;
}

export function PromptSuggestions({ onSelectPrompt }: PromptSuggestionsProps) {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
      {SUGGESTIONS.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelectPrompt(item.prompt)}
          className="group flex flex-col items-start gap-2 rounded-xl border border-app-border bg-app-card p-4 text-left transition-colors duration-150 hover:border-[#3d3d3d] hover:bg-app-card-hover"
        >
          <div className="flex w-full items-center justify-between">
            <SuggestionIcon kind={item.icon} />
          </div>
          <div>
            <p className="text-sm font-medium text-app-text">{item.title}</p>
            <p className="mt-0.5 text-xs text-app-muted">{item.subtitle}</p>
          </div>
        </button>
      ))}
    </div>
  );
}
