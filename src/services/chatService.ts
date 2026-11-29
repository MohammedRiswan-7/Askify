
import type {
  AppSettings,
  ChatMessage,
  FileAttachment,
  ImageAttachment,
} from '../types/chat';

import { authService } from './authService';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');
function getGuestId(): string {
  const storageKey = 'askify_guest_id';

  let guestId = localStorage.getItem(storageKey);

  if (!guestId) {
    guestId = crypto.randomUUID();
    localStorage.setItem(storageKey, guestId);
  }

  return guestId;
}

export interface SendMessagePayload {
  conversationId: string;
  messages: ChatMessage[];
  prompt: string;
  attachments?: FileAttachment[];
  images?: ImageAttachment[];
  settings: AppSettings;
  signal?: AbortSignal;
  onToken?: (chunk: string) => void;
}

export interface ChatResponseResult {
  content: string;
  isPreviewResponse: boolean;
}

async function readSSEStream(
  response: Response,
  payload: SendMessagePayload
): Promise<string> {
  if (!response.body) {
    throw new Error('Streaming response body is unavailable.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = '';
  let fullText = '';

  function processEvent(event: string) {
    const lines = event.split('\n');

    for (const line of lines) {
      if (!line.startsWith('data:')) continue;

      const data = line.slice(5).trim();

      if (!data || data === '[DONE]') continue;

      let parsed: { text?: string; error?: string };

      try {
        parsed = JSON.parse(data);
      } catch {
        throw new Error('Invalid response received from AI backend.');
      }

      if (parsed.error) {
        throw new Error(parsed.error);
      }

      if (typeof parsed.text === 'string') {
        fullText += parsed.text;
        payload.onToken?.(fullText);
      }
    }
  }

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      buffer = buffer.replace(/\r\n/g, '\n');

      const events = buffer.split('\n\n');
      buffer = events.pop() ?? '';

      for (const event of events) {
        processEvent(event);
      }
    }

    buffer += decoder.decode();

    if (buffer.trim()) {
      processEvent(buffer);
    }

    return fullText;
  } finally {
    reader.releaseLock();
  }
}

async function getBackendError(response: Response): Promise<string> {
  const errorText = await response.text().catch(() => '');

  if (response.status === 401) {
    return 'Your session has expired or is invalid. Please log in again.';
  }

  if (response.status === 403) {
    return 'You do not have permission to perform this action.';
  }

  try {
    const data = JSON.parse(errorText);

    return (
      data.detail ||
      data.message ||
      `Backend returned HTTP ${response.status}.`
    );
  } catch {
    return (
      errorText ||
      `Backend returned HTTP ${response.status}. Please check your server.`
    );
  }
}

export const chatService = {
  isBackendConfigured(_settings: AppSettings): boolean {
    return Boolean(API_BASE_URL);
  },

  async sendMessage(
    payload: SendMessagePayload
  ): Promise<ChatResponseResult> {
    if (!API_BASE_URL) {
      throw new Error(
        'Askify backend is not configured. Please contact the application administrator.'
      );
    }

    // JWT is optional in temporary Guest Mode.
    // Logged-in users continue using their existing token.
    const token = authService.getToken();

    const response = await fetch(`${API_BASE_URL}/api/chat/stream`, {
      method: 'POST',

      headers: {'Content-Type': 'application/json',
  ...(token
    ? { Authorization: `Bearer ${token}` }
    : { 'X-Guest-ID': getGuestId() }),
      },

      signal: payload.signal,

      body: JSON.stringify({
        conversationId: payload.conversationId,

        messages: payload.messages.map((message) => ({
          role: message.role,
          content: message.content,
        })),

        prompt: payload.prompt,

        attachments: payload.attachments?.map(
          ({ id, name, size, type, extension }) => ({
            id,
            name,
            size,
            type,
            extension,
          })
        ),

        images: payload.images?.map((image) => ({
          id: image.id,
          name: image.name,
          size: image.size,
          type: image.type,
          analyzeRequested: image.analyzeRequested,
          previewUrl: image.previewUrl,
        })),

        preferences: {
          language: payload.settings.general.language,
          responseStyle: payload.settings.personalization.responseStyle,
          customInstructions:
            payload.settings.personalization.customInstructions,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(await getBackendError(response));
    }

    if (
      response.headers
        .get('content-type')
        ?.includes('text/event-stream')
    ) {
      const content = await readSSEStream(response, payload);

      if (!content.trim()) {
        throw new Error('AI returned an empty response. Please try again.');
      }

      return {
        content,
        isPreviewResponse: false,
      };
    }

    const contentType = response.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      const data = (await response.json()) as {
        reply?: string;
        message?: string;
        text?: string;
      };

      const content = data.reply ?? data.message ?? data.text ?? '';

      if (!content.trim()) {
        throw new Error('AI returned an empty response. Please try again.');
      }

      payload.onToken?.(content);

      return {
        content,
        isPreviewResponse: false,
      };
    }

    const content = await response.text();

    if (!content.trim()) {
      throw new Error('AI returned an empty response. Please try again.');
    }

    payload.onToken?.(content);

    return {
      content,
      isPreviewResponse: false,
    };
  },
};
