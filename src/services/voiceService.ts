export interface VoiceSessionCallbacks {
  onTranscript?: (transcript: string, isFinal: boolean) => void;
  onStatusChange?: (status: 'requesting' | 'listening' | 'stopped' | 'error') => void;
  onError?: (message: string) => void;
  onAudioLevel?: (level: number) => void;
}

interface BrowserSpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface SpeechRecognitionResultEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string };
    };
  };
}

declare global {
  interface Window {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  }
}

export interface ActiveVoiceSession {
  stop: () => void;
}

export const voiceService = {
  isMicrophoneSupported(): boolean {
    return (
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
    );
  },

  isSpeechRecognitionSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
    );
  },

  async startListening(callbacks: VoiceSessionCallbacks): Promise<ActiveVoiceSession> {
    callbacks.onStatusChange?.('requesting');

    let stream: MediaStream | null = null;
    let audioContext: AudioContext | null = null;
    let rafId: number | null = null;
    let recognition: BrowserSpeechRecognition | null = null;
    let isStopped = false;

    const cleanup = () => {
      if (isStopped) return;
      isStopped = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (recognition) {
        try {
          recognition.stop();
        } catch {
          // Ignore stop errors
        }
        recognition = null;
      }
      if (audioContext) {
        audioContext.close().catch(() => undefined);
        audioContext = null;
      }
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
        stream = null;
      }
      callbacks.onAudioLevel?.(0);
      callbacks.onStatusChange?.('stopped');
    };

    try {
      if (this.isMicrophoneSupported()) {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });

        // Set up subtle audio level monitoring if AudioContext is available
        if (typeof AudioContext !== 'undefined') {
          audioContext = new AudioContext();
          const source = audioContext.createMediaStreamSource(stream);
          const analyser = audioContext.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          const dataArray = new Uint8Array(analyser.frequencyBinCount);

          const updateLevel = () => {
            if (isStopped) return;
            analyser.getByteFrequencyData(dataArray);
            const avg = dataArray.reduce((sum, val) => sum + val, 0) / dataArray.length;
            callbacks.onAudioLevel?.(Math.min(1, avg / 90));
            rafId = requestAnimationFrame(updateLevel);
          };
          updateLevel();
        }
      }

      // Optional browser speech recognition for live transcription preview
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRec) {
        recognition = new SpeechRec();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        let finalTranscript = '';

        recognition.onresult = (event) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const text = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += `${text} `;
            } else {
              interim += text;
            }
          }
          const combined = `${finalTranscript}${interim}`.trim();
          callbacks.onTranscript?.(combined, interim.length === 0);
        };

        recognition.onerror = (event) => {
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            callbacks.onError?.('Microphone permission was denied.');
            callbacks.onStatusChange?.('error');
          }
        };

        try {
          recognition.start();
        } catch {
          // Speech recognition may not start in all contexts; audio UI still runs cleanly
        }
      }

      callbacks.onStatusChange?.('listening');
      return { stop: cleanup };
    } catch (error) {
      cleanup();
      const message =
        error instanceof Error && error.name === 'NotAllowedError'
          ? 'Microphone access was denied. Allow microphone permissions in your browser settings.'
          : 'Unable to access the microphone on this device.';
      callbacks.onError?.(message);
      callbacks.onStatusChange?.('error');
      return { stop: () => undefined };
    }
  },

  speakText(text: string, onEnd?: () => void): boolean {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return false;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
    return true;
  },

  stopSpeaking(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  },
};
