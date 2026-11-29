
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { ChatHeader } from './components/ChatHeader';
import { ChatInput } from './components/ChatInput';
import { ChatMessages } from './components/ChatMessages';
import { SettingsLayout } from './components/SettingsLayout';
import { Sidebar } from './components/Sidebar';
import { VoiceModal } from './components/VoiceModal';
import { WelcomeScreen } from './components/WelcomeScreen';

import { chatService } from './services/chatService';
import { conversationService } from './services/conversationService';
import { fileUploadService } from './services/fileUploadService';

import type {
  AppSettings,
  ChatMessage,
  Conversation,
  FeedbackState,
  FileAttachment,
  ImageAttachment,
  SettingsTab,
  UploadedDocument,
} from './types/chat';

import { deriveConversationTitle, generateId } from './utils/formatters';

// Temporary guest identity.
// Authentication will be integrated later using Supabase Auth.
const GUEST_USER = {
  id: 'guest',
  full_name: 'Guest User',
  email: 'Guest Mode',
};

export function App() {
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    conversationService.loadConversations()
  );

  const [activeConversationId, setActiveConversationId] =
    useState<string | null>(() => {
      const saved = conversationService.loadActiveConversationId();
      const loaded = conversationService.loadConversations();

      if (saved && loaded.some((c) => c.id === saved)) {
        return saved;
      }

      return loaded[0]?.id ?? null;
    });

  const [settings, setSettings] = useState<AppSettings>(() =>
    conversationService.loadSettings()
  );

  const [documents, setDocuments] = useState<UploadedDocument[]>(() =>
    fileUploadService.loadDocuments()
  );

  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [images, setImages] = useState<ImageAttachment[]>([]);

  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [isThinking, setIsThinking] = useState(false);
  const [streamingMessageId, setStreamingMessageId] =
    useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('general');

  const docTimersRef = useRef<Map<string, () => void>>(new Map());

  const activeConversation = useMemo(
    () =>
      conversations.find((c) => c.id === activeConversationId) ?? null,
    [conversations, activeConversationId]
  );

  const isBackendConfigured = chatService.isBackendConfigured(settings);

  // Sync theme
  useEffect(() => {
    document.documentElement.setAttribute(
      'data-theme',
      settings.general.theme
    );
  }, [settings.general.theme]);

  // Persist conversations
  useEffect(() => {
    conversationService.saveConversations(conversations);
  }, [conversations]);

  // Persist active conversation
  useEffect(() => {
    conversationService.saveActiveConversationId(activeConversationId);
  }, [activeConversationId]);

  // Persist settings
  useEffect(() => {
    conversationService.saveSettings(settings);
  }, [settings]);

  // Persist uploaded documents
  useEffect(() => {
    fileUploadService.saveDocuments(documents);
  }, [documents]);

  // Cleanup
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();

      docTimersRef.current.forEach((cancel) => cancel());
      docTimersRef.current.clear();
    };
  }, []);

  const handleStopGenerating = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;

    setIsThinking(false);
    setStreamingMessageId(null);
  }, []);

  const handleNewChat = useCallback(() => {
    handleStopGenerating();

    setActiveConversationId(null);
    setInput('');
    setAttachments([]);
    setImages([]);
  }, [handleStopGenerating]);

  const handleSelectConversation = useCallback(
    (id: string) => {
      if (id === activeConversationId) return;

      handleStopGenerating();
      setActiveConversationId(id);
    },
    [activeConversationId, handleStopGenerating]
  );

  const handleRenameConversation = useCallback(
    (id: string, title: string) => {
      setConversations((prev) =>
        conversationService.renameConversation(prev, id, title)
      );
    },
    []
  );

  const handleDeleteConversation = useCallback(
    (id: string) => {
      if (id === activeConversationId) {
        handleStopGenerating();
      }

      setConversations((prev) => {
        const next = conversationService.deleteConversation(prev, id);

        if (activeConversationId === id) {
          setActiveConversationId(next[0]?.id ?? null);
        }

        return next;
      });
    },
    [activeConversationId, handleStopGenerating]
  );

  const handleClearAllConversations = useCallback(() => {
    handleStopGenerating();

    conversationService.clearAllConversations();

    setConversations([]);
    setActiveConversationId(null);
  }, [handleStopGenerating]);

  // AI response generation and streaming
  const runAssistantGeneration = useCallback(
    async (
      conversationId: string,
      historyBeforeAssistant: ChatMessage[],
      promptText: string,
      msgAttachments?: FileAttachment[],
      msgImages?: ImageAttachment[]
    ) => {
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const assistantId = generateId('msg');
      let hasInsertedAssistant = false;

      setIsThinking(true);
      setStreamingMessageId(null);

      try {
        const result = await chatService.sendMessage({
          conversationId,
          messages: historyBeforeAssistant,
          prompt: promptText,
          attachments: msgAttachments,
          images: msgImages,
          settings,
          signal: controller.signal,

          onToken: (partialContent) => {
            if (!hasInsertedAssistant) {
              hasInsertedAssistant = true;

              setIsThinking(false);
              setStreamingMessageId(assistantId);

              const initialAssistantMsg: ChatMessage = {
                id: assistantId,
                role: 'assistant',
                content: partialContent,
                createdAt: Date.now(),
                feedback: null,
              };

              setConversations((prev) =>
                prev.map((c) =>
                  c.id === conversationId
                    ? {
                        ...c,
                        messages: [
                          ...c.messages,
                          initialAssistantMsg,
                        ],
                        updatedAt: Date.now(),
                      }
                    : c
                )
              );
            } else {
              setConversations((prev) =>
                prev.map((c) =>
                  c.id === conversationId
                    ? {
                        ...c,
                        messages: c.messages.map((m) =>
                          m.id === assistantId
                            ? { ...m, content: partialContent }
                            : m
                        ),
                        updatedAt: Date.now(),
                      }
                    : c
                )
              );
            }
          },
        });

        setIsThinking(false);
        setStreamingMessageId(null);

        if (!hasInsertedAssistant) {
          const finalMsg: ChatMessage = {
            id: assistantId,
            role: 'assistant',
            content: result.content,
            createdAt: Date.now(),
            feedback: null,
            isPreviewResponse: result.isPreviewResponse,
          };

          setConversations((prev) =>
            prev.map((c) =>
              c.id === conversationId
                ? {
                    ...c,
                    messages: [...c.messages, finalMsg],
                    updatedAt: Date.now(),
                  }
                : c
            )
          );
        } else {
          setConversations((prev) =>
            prev.map((c) =>
              c.id === conversationId
                ? {
                    ...c,
                    messages: c.messages.map((m) =>
                      m.id === assistantId
                        ? {
                            ...m,
                            content: result.content,
                            isPreviewResponse: result.isPreviewResponse,
                          }
                        : m
                    ),
                  }
                : c
            )
          );
        }
      } catch (err) {
        setIsThinking(false);
        setStreamingMessageId(null);

        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }

        const errorMsg: ChatMessage = {
          id: assistantId,
          role: 'assistant',
          content:
            err instanceof Error
              ? err.message
              : 'An unexpected error occurred while contacting the backend.',
          createdAt: Date.now(),
          isError: true,
        };

        setConversations((prev) =>
          prev.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: hasInsertedAssistant
                    ? c.messages.map((m) =>
                        m.id === assistantId ? errorMsg : m
                      )
                    : [...c.messages, errorMsg],
                  updatedAt: Date.now(),
                }
              : c
          )
        );
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
      }
    },
    [settings]
  );

  // Send user message
  const handleSend = useCallback(
    async (overridePrompt?: string) => {
      const text = (overridePrompt ?? input).trim();

      const outgoingAttachments = overridePrompt ? [] : attachments;
      const outgoingImages = overridePrompt ? [] : images;

      if (
        isThinking ||
        streamingMessageId ||
        (!text &&
          outgoingAttachments.length === 0 &&
          outgoingImages.length === 0)
      ) {
        return;
      }

      const titleSeed =
        text ||
        outgoingImages[0]?.name ||
        outgoingAttachments[0]?.name ||
        'New conversation';

      const userMessage: ChatMessage = {
        id: generateId('msg'),
        role: 'user',
        content: text,
        createdAt: Date.now(),
        attachments:
          outgoingAttachments.length > 0
            ? outgoingAttachments
            : undefined,
        images: outgoingImages.length > 0 ? outgoingImages : undefined,
      };

      let targetId = activeConversationId;
      let nextHistory: ChatMessage[] = [];

      if (!targetId) {
        const created = conversationService.createConversation(titleSeed);

        created.messages = [userMessage];

        targetId = created.id;
        nextHistory = [userMessage];

        setConversations((prev) => [created, ...prev]);
        setActiveConversationId(created.id);
      } else {
        const existing = conversations.find((c) => c.id === targetId);

        nextHistory = [
          ...(existing?.messages ?? []),
          userMessage,
        ];

        setConversations((prev) =>
          prev
            .map((c) => {
              if (c.id !== targetId) return c;

              const shouldRetitle =
                c.messages.length === 0 &&
                c.title === 'New conversation';

              return {
                ...c,
                title: shouldRetitle
                  ? deriveConversationTitle(titleSeed)
                  : c.title,
                messages: [...c.messages, userMessage],
                updatedAt: Date.now(),
              };
            })
            .sort((a, b) => b.updatedAt - a.updatedAt)
        );
      }

      if (!overridePrompt) {
        setInput('');
        setAttachments([]);
        setImages([]);
      }

      await runAssistantGeneration(
        targetId,
        nextHistory,
        text,
        outgoingAttachments,
        outgoingImages
      );
    },
    [
      activeConversationId,
      attachments,
      conversations,
      images,
      input,
      isThinking,
      runAssistantGeneration,
      streamingMessageId,
    ]
  );

  // Regenerate assistant response
  const handleRegenerate = useCallback(
    async (assistantMessageId: string) => {
      if (!activeConversation || isThinking || streamingMessageId) {
        return;
      }

      const idx = activeConversation.messages.findIndex(
        (m) => m.id === assistantMessageId
      );

      if (idx === -1) return;

      let userMsgIndex = idx - 1;

      while (
        userMsgIndex >= 0 &&
        activeConversation.messages[userMsgIndex].role !== 'user'
      ) {
        userMsgIndex--;
      }

      if (userMsgIndex < 0) return;

      const userMsg = activeConversation.messages[userMsgIndex];

      const truncatedHistory = activeConversation.messages.slice(0, idx);

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation.id
            ? {
                ...c,
                messages: truncatedHistory,
                updatedAt: Date.now(),
              }
            : c
        )
      );

      await runAssistantGeneration(
        activeConversation.id,
        truncatedHistory,
        userMsg.content,
        userMsg.attachments,
        userMsg.images
      );
    },
    [
      activeConversation,
      isThinking,
      runAssistantGeneration,
      streamingMessageId,
    ]
  );

  // Message feedback
  const handleFeedback = useCallback(
    (messageId: string, feedback: FeedbackState) => {
      if (!activeConversationId) return;

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversationId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === messageId
                    ? { ...m, feedback }
                    : m
                ),
              }
            : c
        )
      );
    },
    [activeConversationId]
  );

  // Document uploads
  const handleAddDocuments = useCallback((files: File[]) => {
    const newEntries = files.map((file) =>
      fileUploadService.createDocumentEntry(file)
    );

    setDocuments((prev) => [...newEntries, ...prev]);

    for (const entry of newEntries) {
      const cancel = fileUploadService.stageDocumentLocally(
        entry.id,
        (id, progress, done) => {
          setDocuments((prev) =>
            prev.map((doc) =>
              doc.id === id
                ? {
                    ...doc,
                    progress,
                    status: done ? 'staged' : 'staging',
                  }
                : doc
            )
          );

          if (done) {
            docTimersRef.current.delete(id);
          }
        }
      );

      docTimersRef.current.set(entry.id, cancel);
    }
  }, []);

  const handleRemoveDocument = useCallback((id: string) => {
    const cancel = docTimersRef.current.get(id);

    if (cancel) {
      cancel();
      docTimersRef.current.delete(id);
    }

    setDocuments((prev) =>
      prev.filter((doc) => doc.id !== id)
    );
  }, []);

  const openSettings = useCallback((tab: SettingsTab = 'general') => {
    setSettingsTab(tab);
    setIsSettingsOpen(true);
  }, []);

  const isGenerating = isThinking || streamingMessageId !== null;
  const messages = activeConversation?.messages ?? [];

  // Direct guest access: no login screen.
  return (
    <div className="flex h-screen w-full overflow-hidden bg-app-bg text-app-text">
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        isDesktopOpen={isDesktopSidebarOpen}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onToggleDesktop={() =>
          setIsDesktopSidebarOpen((prev) => !prev)
        }
        onNewChat={handleNewChat}
        onSelectConversation={handleSelectConversation}
        onRenameConversation={handleRenameConversation}
        onDeleteConversation={handleDeleteConversation}
        onClearAllConversations={handleClearAllConversations}
        onOpenSettings={openSettings}
      />

      <main className="flex min-w-0 flex-1 flex-col bg-app-bg">
        <ChatHeader
          title={activeConversation?.title ?? 'New conversation'}
          isSidebarOpen={isDesktopSidebarOpen}
          isBackendConfigured={isBackendConfigured}
          onToggleSidebar={() =>
            setIsDesktopSidebarOpen((prev) => !prev)
          }
          onOpenMobileSidebar={() =>
            setIsMobileSidebarOpen(true)
          }
          onNewChat={handleNewChat}
        />

        {/* Guest mode indicator */}
        <div
          className="flex items-center justify-end border-b px-4 py-1.5 text-xs"
          style={{
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          <span>{GUEST_USER.full_name} · Temporary Guest Mode</span>
        </div>

        {messages.length === 0 && !isThinking ? (
          <WelcomeScreen
            onSelectPrompt={(prompt) => void handleSend(prompt)}
          />
        ) : (
          <ChatMessages
            messages={messages}
            isThinking={isThinking}
            streamingMessageId={streamingMessageId}
            autoScroll={settings.personalization.autoScroll}
            compactSpacing={settings.personalization.compactSpacing}
            onStopGenerating={handleStopGenerating}
            onRegenerate={(id) => void handleRegenerate(id)}
            onFeedback={handleFeedback}
          />
        )}

        <ChatInput
          value={input}
          onChange={setInput}
          attachments={attachments}
          images={images}
          onAddAttachments={(files) =>
            setAttachments((prev) => [...prev, ...files])
          }
          onRemoveAttachment={(id) =>
            setAttachments((prev) =>
              prev.filter((item) => item.id !== id)
            )
          }
          onAddImages={(imgs) =>
            setImages((prev) => [...prev, ...imgs])
          }
          onRemoveImage={(id) =>
            setImages((prev) =>
              prev.filter((item) => item.id !== id)
            )
          }
          onToggleAnalyzeImage={(id) =>
            setImages((prev) =>
              prev.map((img) =>
                img.id === id
                  ? {
                      ...img,
                      analyzeRequested: !img.analyzeRequested,
                    }
                  : img
              )
            )
          }
          onSend={() => void handleSend()}
          onStopGenerating={handleStopGenerating}
          onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
          isGenerating={isGenerating}
          enterKeyBehavior={settings.general.enterKeyBehavior}
        />
      </main>

      <VoiceModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onUseTranscript={(transcript) =>
          setInput((prev) =>
            prev ? `${prev} ${transcript}` : transcript
          )
        }
      />

      <SettingsLayout
        isOpen={isSettingsOpen}
        activeTab={settingsTab}
        onTabChange={setSettingsTab}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateGeneral={(patch) =>
          setSettings((prev) => ({
            ...prev,
            general: {
              ...prev.general,
              ...patch,
            },
          }))
        }
        onUpdatePersonalization={(patch) =>
          setSettings((prev) => ({
            ...prev,
            personalization: {
              ...prev.personalization,
              ...patch,
            },
          }))
        }
        conversationCount={conversations.length}
        onClearAllConversations={handleClearAllConversations}
        documents={documents}
        onAddDocuments={handleAddDocuments}
        onRemoveDocument={handleRemoveDocument}
        isBackendConfigured={isBackendConfigured}
      />
    </div>
  );
}

export default App;
