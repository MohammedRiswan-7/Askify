import type { AppSettings, ResponseStyle } from '../types/chat';

interface PersonalizationSettingsProps {
  settings: AppSettings['personalization'];
  onUpdate: (patch: Partial<AppSettings['personalization']>) => void;
}

const RESPONSE_STYLES: { id: ResponseStyle; label: string; description: string }[] = [
  { id: 'balanced', label: 'Balanced', description: 'Clear, natural responses for everyday tasks' },
  { id: 'concise', label: 'Concise', description: 'Short, direct answers with minimal filler' },
  { id: 'detailed', label: 'Detailed', description: 'Thorough explanations with examples' },
  { id: 'technical', label: 'Technical', description: 'Precise engineering and architectural focus' },
  { id: 'creative', label: 'Creative', description: 'Expressive ideation and exploratory angles' },
];

export function PersonalizationSettings({
  settings,
  onUpdate,
}: PersonalizationSettingsProps) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-base font-semibold text-app-text">Personalization</h3>
        <p className="mt-1 text-xs text-app-muted">
          Tailor response tone, custom instructions, and reading preferences.
        </p>
      </div>

      {/* Preferred response style */}
      <div className="border-t border-app-border pt-5">
        <p className="text-sm font-medium text-app-text">Preferred response style</p>
        <p className="mt-0.5 text-xs text-app-muted">
          Sent as a preference hint to your Cohere backend.
        </p>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {RESPONSE_STYLES.map((style) => {
            const active = settings.responseStyle === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => onUpdate({ responseStyle: style.id })}
                className={`flex flex-col items-start rounded-xl border p-3 text-left transition-colors ${
                  active
                    ? 'border-app-accent bg-app-card-hover'
                    : 'border-app-border bg-app-card hover:bg-app-card-hover'
                }`}
              >
                <span className="text-xs font-medium text-app-text">{style.label}</span>
                <span className="mt-0.5 text-[11px] text-app-muted">{style.description}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom instructions */}
      <div className="border-t border-app-border pt-5">
        <label htmlFor="custom-instructions" className="text-sm font-medium text-app-text">
          Custom instructions
        </label>
        <p className="mt-0.5 text-xs text-app-muted">
          Add context about your role, preferred formatting, or constraints.
        </p>
        <textarea
          id="custom-instructions"
          rows={4}
          value={settings.customInstructions}
          onChange={(e) => onUpdate({ customInstructions: e.target.value })}
          placeholder="Example: Prefer TypeScript examples, summarize key takeaways first, and keep explanations practical."
          className="mt-2.5 w-full resize-none rounded-xl border border-app-border bg-app-input p-3 text-xs leading-relaxed text-app-text placeholder:text-app-muted focus:border-[#424242] focus:outline-none"
        />
      </div>

      {/* User preferences */}
      <div className="flex flex-col gap-4 border-t border-app-border pt-5">
        <p className="text-sm font-medium text-app-text">User preferences</p>

        <ToggleRow
          label="Auto-scroll to latest message"
          description="Keep the newest message in view during streaming."
          checked={settings.autoScroll}
          onChange={(checked) => onUpdate({ autoScroll: checked })}
        />

        <ToggleRow
          label="Compact message spacing"
          description="Use tighter vertical spacing between conversation turns."
          checked={settings.compactSpacing}
          onChange={(checked) => onUpdate({ compactSpacing: checked })}
        />
      </div>
    </div>
  );
}

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function ToggleRow({ label, description, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-xs font-medium text-app-text">{label}</p>
        <p className="text-[11px] text-app-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 shrink-0 rounded-full border transition-colors ${
          checked
            ? 'border-app-accent bg-app-accent'
            : 'border-app-border bg-app-input'
        }`}
      >
        <span
          className={`block h-3.5 w-3.5 rounded-full transition-transform ${
            checked
              ? 'translate-x-4 bg-app-accent-fg'
              : 'translate-x-0.5 bg-app-muted'
          }`}
        />
      </button>
    </div>
  );
}
