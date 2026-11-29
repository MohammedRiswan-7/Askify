export type MessageRole = 'user' | 'assistant';

export type FeedbackState = 'like' | 'dislike' | null;

export interface FileAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  extension: string;
}

export interface ImageAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  previewUrl: string;
  analyzeRequested: boolean;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: number;
  attachments?: FileAttachment[];
  images?: ImageAttachment[];
  feedback?: FeedbackState;
  isPreviewResponse?: boolean;
  isError?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export type ThemeMode = 'dark' | 'charcoal' | 'light';
export type EnterKeyBehavior = 'send' | 'newline';
export type ResponseStyle = 'balanced' | 'concise' | 'detailed' | 'technical' | 'creative';

export interface AppSettings {
  general: {
    theme: ThemeMode;
    language: string;
    enterKeyBehavior: EnterKeyBehavior;
    backendUrl: string;
  };
  personalization: {
    responseStyle: ResponseStyle;
    customInstructions: string;
    autoScroll: boolean;
    compactSpacing: boolean;
  };
}

export interface UploadedDocument {
  id: string;
  name: string;
  size: number;
  type: string;
  extension: string;
  progress: number;
  status: 'staging' | 'staged' | 'error';
  addedAt: number;
  errorMessage?: string;
}

export type SettingsTab = 'general' | 'personalization' | 'data' | 'about';
