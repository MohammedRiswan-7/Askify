import { useMemo, useState } from 'react';
import {
  Check,
  MessageSquare,
  PanelLeftClose,
  Pencil,
  Plus,
  Search,
  Settings,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { Conversation, SettingsTab } from '../types/chat';
import { type DateBucket, getDateBucket } from '../utils/formatters';
import { ProfileMenu } from './ProfileMenu';

interface SidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  isDesktopOpen: boolean;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onToggleDesktop: () => void;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onRenameConversation: (id: string, title: string) => void;
  onDeleteConversation: (id: string) => void;
  onClearAllConversations: () => void;
  onOpenSettings: (tab?: SettingsTab) => void;
}

const BUCKET_ORDER: DateBucket[] = ['Today', 'Yesterday', 'Previous 7 Days', 'Older'];

export function Sidebar({
  conversations,
  activeConversationId,
  isDesktopOpen,
  isMobileOpen,
  onCloseMobile,
  onToggleDesktop,
  onNewChat,
  onSelectConversation,
  onRenameConversation,
  onDeleteConversation,
  onClearAllConversations,
  onOpenSettings,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (conv) =>
        conv.title.toLowerCase().includes(q) ||
        conv.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [conversations, searchQuery]);

  const grouped = useMemo(() => {
    const map = new Map<DateBucket, Conversation[]>();
    for (const bucket of BUCKET_ORDER) {
      map.set(bucket, []);
    }
    for (const conv of filteredConversations) {
      const bucket = getDateBucket(conv.updatedAt);
      map.get(bucket)?.push(conv);
    }
    return BUCKET_ORDER.map((bucket) => ({
      bucket,
      items: map.get(bucket) ?? [],
    })).filter((g) => g.items.length > 0);
  }, [filteredConversations]);

  const recentConversations = useMemo(
    () => filteredConversations.slice(0, 3),
    [filteredConversations]
  );

  const startEditing = (conv: Conversation) => {
    setEditingId(conv.id);
    setEditingTitle(conv.title);
  };

  const commitRename = (id: string) => {
    if (editingTitle.trim()) {
      onRenameConversation(id, editingTitle.trim());
    }
    setEditingId(null);
    setEditingTitle('');
  };

  const sidebarBody = (
    <div className="flex h-full w-[268px] flex-col border-r border-app-border bg-app-sidebar">
      {/* Brand header */}
      <div className="flex h-14 shrink-0 items-center justify-between px-3">
        <div className="flex items-center gap-2.5 px-1">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-app-border bg-app-card text-app-text">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-app-text">
            Askify bot
          </span>
        </div>

        {/* Desktop collapse button */}
        <button
          type="button"
          onClick={onToggleDesktop}
          aria-label="Collapse sidebar"
          title="Collapse sidebar"
          className="hidden h-8 w-8 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-app-card-hover hover:text-app-text md:flex"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>

        {/* Mobile close button */}
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-app-card-hover hover:text-app-text md:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* New Chat + Search */}
      <div className="flex shrink-0 flex-col gap-2 px-3 pb-3">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-between rounded-xl border border-app-border bg-app-card px-3 py-2 text-sm font-medium text-app-text transition-colors hover:border-[#3d3d3d] hover:bg-app-card-hover"
        >
          <span className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            New Chat
          </span>
        </button>

        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-app-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            aria-label="Search conversations"
            className="w-full rounded-xl border border-app-border bg-app-input py-1.5 pl-8 pr-8 text-xs text-app-text placeholder:text-app-muted focus:border-[#424242] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 flex h-5 w-5 items-center justify-center rounded text-app-muted hover:text-app-text"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Conversations list */}
      <div className="flex-1 overflow-y-auto px-2 pb-3">
        {conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
            <MessageSquare className="mb-2 h-5 w-5 text-app-muted" />
            <p className="text-xs font-medium text-app-text">No conversations yet</p>
            <p className="mt-1 text-[11px] text-app-muted">
              Start a new chat to begin talking with your assistant.
            </p>
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <p className="text-xs font-medium text-app-text">No matching chats</p>
            <p className="mt-1 text-[11px] text-app-muted">
              Try a different keyword or clear your search.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Recent quick section when not searching */}
            {!searchQuery && recentConversations.length > 0 && (
              <div>
                <p className="px-2.5 pb-1 text-[11px] font-medium text-app-muted">
                  Recent
                </p>
                <div className="flex flex-col gap-0.5">
                  {recentConversations.map((conv) => (
                    <ConversationRow
                      key={`recent-${conv.id}`}
                      conversation={conv}
                      isActive={conv.id === activeConversationId}
                      isEditing={editingId === conv.id}
                      editingTitle={editingTitle}
                      onEditingTitleChange={setEditingTitle}
                      onSelect={() => {
                        onSelectConversation(conv.id);
                        onCloseMobile();
                      }}
                      onStartRename={() => startEditing(conv)}
                      onCommitRename={() => commitRename(conv.id)}
                      onCancelRename={() => setEditingId(null)}
                      onDelete={() => onDeleteConversation(conv.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Grouped Conversation History */}
            {grouped.map((group) => (
              <div key={group.bucket}>
                <p className="px-2.5 pb-1 text-[11px] font-medium text-app-muted">
                  {group.bucket}
                </p>
                <div className="flex flex-col gap-0.5">
                  {group.items.map((conv) => (
                    <ConversationRow
                      key={conv.id}
                      conversation={conv}
                      isActive={conv.id === activeConversationId}
                      isEditing={editingId === conv.id}
                      editingTitle={editingTitle}
                      onEditingTitleChange={setEditingTitle}
                      onSelect={() => {
                        onSelectConversation(conv.id);
                        onCloseMobile();
                      }}
                      onStartRename={() => startEditing(conv)}
                      onCommitRename={() => commitRename(conv.id)}
                      onCancelRename={() => setEditingId(null)}
                      onDelete={() => onDeleteConversation(conv.id)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Settings + User Profile */}
      <div className="shrink-0 border-t border-app-border p-2.5">
        <button
          type="button"
          onClick={() => {
            onOpenSettings('general');
            onCloseMobile();
          }}
          className="mb-1 flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-app-muted transition-colors hover:bg-app-card-hover hover:text-app-text"
        >
          <Settings className="h-4 w-4" />
          Settings
        </button>

        <ProfileMenu
          conversationCount={conversations.length}
          onOpenSettings={(tab) => {
            onOpenSettings(tab);
            onCloseMobile();
          }}
          onClearAllConversations={onClearAllConversations}
        />
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden shrink-0 overflow-hidden transition-all duration-200 md:block ${
          isDesktopOpen ? 'w-[268px]' : 'w-0'
        }`}
      >
        {sidebarBody}
      </aside>

      {/* Mobile slide-out navigation drawer */}
      <div
        className={`fixed inset-0 z-40 md:hidden ${
          isMobileOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        aria-hidden={!isMobileOpen}
      >
        <div
          onClick={onCloseMobile}
          className={`absolute inset-0 bg-black/70 transition-opacity duration-200 ${
            isMobileOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <aside
          className={`relative h-full w-[268px] transition-transform duration-200 ${
            isMobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {sidebarBody}
        </aside>
      </div>
    </>
  );
}

interface ConversationRowProps {
  conversation: Conversation;
  isActive: boolean;
  isEditing: boolean;
  editingTitle: string;
  onEditingTitleChange: (val: string) => void;
  onSelect: () => void;
  onStartRename: () => void;
  onCommitRename: () => void;
  onCancelRename: () => void;
  onDelete: () => void;
}

function ConversationRow({
  conversation,
  isActive,
  isEditing,
  editingTitle,
  onEditingTitleChange,
  onSelect,
  onStartRename,
  onCommitRename,
  onCancelRename,
  onDelete,
}: ConversationRowProps) {
  if (isEditing) {
    return (
      <div className="flex items-center gap-1 rounded-lg border border-app-border bg-app-input px-2 py-1">
        <input
          type="text"
          value={editingTitle}
          autoFocus
          onChange={(e) => onEditingTitleChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onCommitRename();
            if (e.key === 'Escape') onCancelRename();
          }}
          className="min-w-0 flex-1 bg-transparent text-xs text-app-text focus:outline-none"
        />
        <button
          type="button"
          onClick={onCommitRename}
          aria-label="Save title"
          className="flex h-6 w-6 items-center justify-center rounded text-app-text hover:bg-app-card-hover"
        >
          <Check className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onCancelRename}
          aria-label="Cancel rename"
          className="flex h-6 w-6 items-center justify-center rounded text-app-muted hover:text-app-text"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`group flex items-center justify-between rounded-lg px-2.5 py-2 text-xs transition-colors ${
        isActive
          ? 'bg-app-card-hover text-app-text'
          : 'text-app-muted hover:bg-app-card hover:text-app-text'
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        className="min-w-0 flex-1 truncate text-left font-normal"
        title={conversation.title}
      >
        {conversation.title}
      </button>

      <div className="ml-1.5 flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onStartRename();
          }}
          aria-label={`Rename ${conversation.title}`}
          title="Rename conversation"
          className="flex h-6 w-6 items-center justify-center rounded text-app-muted transition-colors hover:bg-app-input hover:text-app-text"
        >
          <Pencil className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          aria-label={`Delete ${conversation.title}`}
          title="Delete conversation"
          className="flex h-6 w-6 items-center justify-center rounded text-app-muted transition-colors hover:bg-app-input hover:text-app-text"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
