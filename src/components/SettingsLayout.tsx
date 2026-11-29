import { Database, Info, Settings, Sliders, X } from 'lucide-react';
import type { AppSettings, SettingsTab, UploadedDocument } from '../types/chat';
import { AboutSection } from './AboutSection';
import { DataManagement } from './DataManagement';
import { GeneralSettings } from './GeneralSettings';
import { PersonalizationSettings } from './PersonalizationSettings';

interface SettingsLayoutProps {
  isOpen: boolean;
  activeTab: SettingsTab;
  onTabChange: (tab: SettingsTab) => void;
  onClose: () => void;
  settings: AppSettings;
  onUpdateGeneral: (patch: Partial<AppSettings['general']>) => void;
  onUpdatePersonalization: (patch: Partial<AppSettings['personalization']>) => void;
  conversationCount: number;
  onClearAllConversations: () => void;
  documents: UploadedDocument[];
  onAddDocuments: (files: File[]) => void;
  onRemoveDocument: (id: string) => void;
  isBackendConfigured: boolean;
}

const TABS: { id: SettingsTab; label: string; icon: typeof Settings }[] = [
  { id: 'general', label: 'General', icon: Settings },
  { id: 'personalization', label: 'Personalization', icon: Sliders },
  { id: 'data', label: 'My Data', icon: Database },
  { id: 'about', label: 'About', icon: Info },
];

export function SettingsLayout({
  isOpen,
  activeTab,
  onTabChange,
  onClose,
  settings,
  onUpdateGeneral,
  onUpdatePersonalization,
  conversationCount,
  onClearAllConversations,
  documents,
  onAddDocuments,
  onRemoveDocument,
  isBackendConfigured,
}: SettingsLayoutProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[85vh] max-h-[680px] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-app-border bg-app-sidebar shadow-2xl"
      >
        {/* Top bar */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-app-border px-5">
          <h2 className="text-sm font-semibold text-app-text">Settings</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-app-card-hover hover:text-app-text"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body: Sidebar nav + Content */}
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          {/* Navigation */}
          <nav
            aria-label="Settings sections"
            className="flex shrink-0 gap-1 overflow-x-auto border-b border-app-border p-2.5 md:w-52 md:flex-col md:border-b-0 md:border-r md:p-3"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-app-card-hover text-app-text'
                      : 'text-app-muted hover:bg-app-card hover:text-app-text'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Active section */}
          <div className="flex-1 overflow-y-auto bg-app-bg p-5 sm:p-6">
            {activeTab === 'general' && (
              <GeneralSettings
                settings={settings.general}
                conversationCount={conversationCount}
                onUpdate={onUpdateGeneral}
                onClearAllConversations={onClearAllConversations}
              />
            )}

            {activeTab === 'personalization' && (
              <PersonalizationSettings
                settings={settings.personalization}
                onUpdate={onUpdatePersonalization}
              />
            )}

            {activeTab === 'data' && (
              <DataManagement
                documents={documents}
                onAddDocuments={onAddDocuments}
                onRemoveDocument={onRemoveDocument}
              />
            )}

            {activeTab === 'about' && (
              <AboutSection isBackendConfigured={isBackendConfigured} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
