import { useEffect, useRef, useState } from 'react';
import { ChevronUp, Database, Settings, Trash2, User } from 'lucide-react';
import type { SettingsTab } from '../types/chat';

interface ProfileMenuProps {
  conversationCount: number;
  onOpenSettings: (tab?: SettingsTab) => void;
  onClearAllConversations: () => void;
}

export function ProfileMenu({
  conversationCount,
  onOpenSettings,
  onClearAllConversations,
}: ProfileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setConfirmClear(false);
      return;
    }

    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  return (
    <div className="relative" ref={menuRef}>
      {isOpen && (
        <div className="absolute bottom-full left-0 right-0 z-30 mb-2 overflow-hidden rounded-xl border border-app-border bg-app-card p-1.5 shadow-lg">
          <div className="border-b border-app-border px-2.5 py-2">
            <p className="text-xs font-medium text-app-text">Workspace User</p>
            <p className="text-[11px] text-app-muted">Cohere API Workspace</p>
          </div>

          <div className="mt-1 flex flex-col gap-0.5">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenSettings('general');
              }}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-app-text transition-colors hover:bg-app-card-hover"
            >
              <Settings className="h-3.5 w-3.5 text-app-muted" />
              Settings
            </button>

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenSettings('data');
              }}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-app-text transition-colors hover:bg-app-card-hover"
            >
              <Database className="h-3.5 w-3.5 text-app-muted" />
              My Data
            </button>

            {conversationCount > 0 && (
              <>
                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-app-muted transition-colors hover:bg-app-card-hover hover:text-app-text"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear all conversations
                  </button>
                ) : (
                  <div className="mt-1 rounded-lg border border-app-border bg-app-sidebar p-2">
                    <p className="text-[11px] text-app-text">Delete all {conversationCount} chats?</p>
                    <div className="mt-2 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onClearAllConversations();
                          setConfirmClear(false);
                          setIsOpen(false);
                        }}
                        className="flex-1 rounded-md bg-app-accent px-2 py-1 text-[11px] font-medium text-app-accent-fg hover:opacity-90"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="flex-1 rounded-md border border-app-border px-2 py-1 text-[11px] text-app-muted hover:text-app-text"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-app-card-hover"
        aria-expanded={isOpen}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-app-border bg-app-card text-app-text">
            <User className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-app-text">Workspace User</p>
            <p className="truncate text-[11px] text-app-muted">Local Profile</p>
          </div>
        </div>
        <ChevronUp
          className={`h-4 w-4 shrink-0 text-app-muted transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>
    </div>
  );
}
