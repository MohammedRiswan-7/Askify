
import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { AppSettings, EnterKeyBehavior, ThemeMode } from '../types/chat';

interface GeneralSettingsProps {
  settings: AppSettings['general'];
  conversationCount: number;
  onUpdate: (patch: Partial<AppSettings['general']>) => void;
  onClearAllConversations: () => void;
}

const LANGUAGES = ['English', 'Spanish', 'French', 'German', 'Hindi', 'Japanese'];

export function GeneralSettings({
  settings,
  conversationCount,
  onUpdate,
  onClearAllConversations,
}: GeneralSettingsProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-base font-semibold text-app-text">General</h3>
        <p className="mt-1 text-xs text-app-muted">
          Configure appearance, language, and keyboard behavior.
        </p>
      </div>

      {/* Theme selection */}
      <div className="flex flex-col gap-2 border-t border-app-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <label htmlFor="theme-select" className="text-sm font-medium text-app-text">
            Theme
          </label>
          <p className="text-xs text-app-muted">Select your workspace color surface.</p>
        </div>
        <select
          id="theme-select"
          value={settings.theme}
          onChange={(e) => onUpdate({ theme: e.target.value as ThemeMode })}
          className="rounded-xl border border-app-border bg-app-input px-3 py-2 text-xs text-app-text focus:border-[#424242] focus:outline-none"
        >
          <option value="dark">Dark (Default)</option>
          <option value="charcoal">Charcoal</option>
          <option value="light">Light</option>
        </select>
      </div>

      {/* Language selection */}
      <div className="flex flex-col gap-2 border-t border-app-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <label htmlFor="language-select" className="text-sm font-medium text-app-text">
            Language
          </label>
          <p className="text-xs text-app-muted">Preferred response and interface language.</p>
        </div>
        <select
          id="language-select"
          value={settings.language}
          onChange={(e) => onUpdate({ language: e.target.value })}
          className="rounded-xl border border-app-border bg-app-input px-3 py-2 text-xs text-app-text focus:border-[#424242] focus:outline-none"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
      </div>

      {/* Enter key behavior */}
      <div className="flex flex-col gap-2 border-t border-app-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <label htmlFor="enter-behavior" className="text-sm font-medium text-app-text">
            Enter key behavior
          </label>
          <p className="text-xs text-app-muted">
            Choose how pressing Enter behaves in chat input.
          </p>
        </div>
        <select
          id="enter-behavior"
          value={settings.enterKeyBehavior}
          onChange={(e) => onUpdate({
            enterKeyBehavior: e.target.value as EnterKeyBehavior
          })}
          className="rounded-xl border border-app-border bg-app-input px-3 py-2 text-xs text-app-text focus:border-[#424242] focus:outline-none"
        >
          <option value="send">Enter sends · Shift+Enter newline</option>
          <option value="newline">Enter newline · Ctrl+Enter sends</option>
        </select>
      </div>

      {/* Clear all conversations */}
      <div className="flex flex-col gap-3 border-t border-app-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-app-text">Clear conversation history</p>
          <p className="text-xs text-app-muted">
            Remove all saved local conversations ({conversationCount} total).
          </p>
        </div>

        {!confirmClear ? (
          <button
            type="button"
            disabled={conversationCount === 0}
            onClick={() => setConfirmClear(true)}
            className={`inline-flex items-center gap-1.5 rounded-xl border border-app-border px-3 py-2 text-xs font-medium transition-colors ${
              conversationCount === 0
                ? 'cursor-not-allowed text-app-muted opacity-50'
                : 'bg-app-card text-app-text hover:bg-app-card-hover'
            }`}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear all
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClearAllConversations();
                setConfirmClear(false);
              }}
              className="rounded-xl bg-app-accent px-3 py-2 text-xs font-medium text-app-accent-fg hover:opacity-90"
            >
              Confirm delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="rounded-xl border border-app-border bg-app-card px-3 py-2 text-xs text-app-muted hover:text-app-text"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
