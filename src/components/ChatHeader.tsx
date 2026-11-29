import { Menu, PanelLeft, SquarePen } from 'lucide-react';

interface ChatHeaderProps {
  title: string;
  isSidebarOpen: boolean;
  isBackendConfigured: boolean;
  onToggleSidebar: () => void;
  onOpenMobileSidebar: () => void;
  onNewChat: () => void;
}

export function ChatHeader({
  title,
  isSidebarOpen,
  isBackendConfigured,
  onToggleSidebar,
  onOpenMobileSidebar,
  onNewChat,
}: ChatHeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between border-b border-app-border bg-app-bg/95 px-3 backdrop-blur-sm sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        {/* Mobile drawer toggle */}
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-app-card-hover hover:text-app-text md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Desktop collapsed sidebar toggle */}
        {!isSidebarOpen && (
          <div className="hidden items-center gap-1 md:flex">
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-app-card-hover hover:text-app-text"
            >
              <PanelLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNewChat}
              aria-label="New chat"
              title="New chat"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-app-card-hover hover:text-app-text"
            >
              <SquarePen className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="flex min-w-0 items-center gap-2.5 pl-1">
          <span className="truncate text-sm font-medium text-app-text">{title}</span>
          <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-app-border bg-app-card px-2.5 py-0.5 text-[11px] font-medium text-app-muted sm:inline-flex">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isBackendConfigured ? 'bg-app-accent' : 'bg-app-muted'
              }`}
            />
            {isBackendConfigured ? 'Agent Connected' : 'Cohere · Preview'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onNewChat}
          aria-label="Start new chat"
          title="New chat"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-app-card-hover hover:text-app-text md:hidden"
        >
          <SquarePen className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
