import type { AppSettings, ChatMessage, Conversation } from '../types/chat';
import { deriveConversationTitle, generateId } from '../utils/formatters';

const CONVERSATIONS_KEY = 'cohere_chat_conversations_v1';
const ACTIVE_CONVERSATION_KEY = 'cohere_chat_active_id_v1';
const SETTINGS_KEY = 'cohere_chat_settings_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  general: {
    theme: 'dark',
    language: 'English',
    enterKeyBehavior: 'send',
    backendUrl: import.meta.env.VITE_API_BASE_URL ?? '',
  },
  personalization: {
    responseStyle: 'balanced',
    customInstructions: '',
    autoScroll: true,
    compactSpacing: false,
  },
};

export const conversationService = {
  loadConversations(): Conversation[] {
    try {
      const raw = localStorage.getItem(CONVERSATIONS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as Conversation[];
      if (!Array.isArray(parsed)) return [];
      return parsed.sort((a, b) => b.updatedAt - a.updatedAt);
    } catch {
      return [];
    }
  },

  saveConversations(conversations: Conversation[]): void {
    try {
      localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
    } catch {
      // Ignore storage quota errors gracefully
    }
  },

  loadActiveConversationId(): string | null {
    try {
      return localStorage.getItem(ACTIVE_CONVERSATION_KEY);
    } catch {
      return null;
    }
  },

  saveActiveConversationId(id: string | null): void {
    try {
      if (id) {
        localStorage.setItem(ACTIVE_CONVERSATION_KEY, id);
      } else {
        localStorage.removeItem(ACTIVE_CONVERSATION_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  },

  createConversation(initialPrompt?: string): Conversation {
    const now = Date.now();
    return {
      id: generateId('conv'),
      title: initialPrompt ? deriveConversationTitle(initialPrompt) : 'New conversation',
      messages: [],
      createdAt: now,
      updatedAt: now,
    };
  },

  renameConversation(conversations: Conversation[], id: string, title: string): Conversation[] {
    const trimmed = title.trim();
    if (!trimmed) return conversations;
    return conversations.map((conv) =>
      conv.id === id ? { ...conv, title: trimmed, updatedAt: Date.now() } : conv
    );
  },

  deleteConversation(conversations: Conversation[], id: string): Conversation[] {
    return conversations.filter((conv) => conv.id !== id);
  },

  clearAllConversations(): void {
    try {
      localStorage.removeItem(CONVERSATIONS_KEY);
      localStorage.removeItem(ACTIVE_CONVERSATION_KEY);
    } catch {
      // Ignore storage errors
    }
  },

  appendMessages(
    conversations: Conversation[],
    conversationId: string,
    newMessages: ChatMessage[],
    autoTitleFrom?: string
  ): Conversation[] {
    return conversations
      .map((conv) => {
        if (conv.id !== conversationId) return conv;
        const shouldRetitle =
          conv.messages.length === 0 && conv.title === 'New conversation' && autoTitleFrom;
        return {
          ...conv,
          title: shouldRetitle ? deriveConversationTitle(autoTitleFrom) : conv.title,
          messages: [...conv.messages, ...newMessages],
          updatedAt: Date.now(),
        };
      })
      .sort((a, b) => b.updatedAt - a.updatedAt);
  },

  loadSettings(): AppSettings {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return DEFAULT_SETTINGS;
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      return {
        general: { ...DEFAULT_SETTINGS.general, ...parsed.general },
        personalization: { ...DEFAULT_SETTINGS.personalization, ...parsed.personalization },
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings: AppSettings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  },
};
