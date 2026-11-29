import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Square, X } from 'lucide-react';
import { type ActiveVoiceSession, voiceService } from '../services/voiceService';

interface VoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUseTranscript: (transcript: string) => void;
}

const WAVE_BARS = [
  { delay: '0ms', height: 22 },
  { delay: '140ms', height: 38 },
  { delay: '260ms', height: 52 },
  { delay: '80ms', height: 64 },
  { delay: '320ms', height: 46 },
  { delay: '180ms', height: 70 },
  { delay: '40ms', height: 48 },
  { delay: '240ms', height: 62 },
  { delay: '120ms', height: 38 },
  { delay: '300ms', height: 50 },
  { delay: '90ms', height: 34 },
  { delay: '210ms', height: 24 },
];

export function VoiceModal({ isOpen, onClose, onUseTranscript }: VoiceModalProps) {
  const [status, setStatus] = useState<'requesting' | 'listening' | 'stopped' | 'error'>(
    'requesting'
  );
  const [transcript, setTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const sessionRef = useRef<ActiveVoiceSession | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    setTranscript('');
    setErrorMessage(null);
    setStatus('requesting');

    voiceService
      .startListening({
        onStatusChange: (nextStatus) => {
          if (active) setStatus(nextStatus);
        },
        onTranscript: (text) => {
          if (active) setTranscript(text);
        },
        onError: (msg) => {
          if (active) setErrorMessage(msg);
        },
        onAudioLevel: (lvl) => {
          if (active) setAudioLevel(lvl);
        },
      })
      .then((session) => {
        if (!active) {
          session.stop();
          return;
        }
        sessionRef.current = session;
      });

    return () => {
      active = false;
      sessionRef.current?.stop();
      sessionRef.current = null;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const isListening = status === 'listening';

  const handleStopRecording = () => {
    sessionRef.current?.stop();
    sessionRef.current = null;
    setStatus('stopped');
  };

  const handleCancel = () => {
    sessionRef.current?.stop();
    sessionRef.current = null;
    onClose();
  };

  const handleApply = () => {
    sessionRef.current?.stop();
    sessionRef.current = null;
    if (transcript.trim()) {
      onUseTranscript(transcript.trim());
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Voice input"
    >
      <div className="relative flex w-full max-w-md flex-col items-center rounded-2xl border border-app-border bg-app-sidebar p-6 text-center">
        <button
          type="button"
          onClick={handleCancel}
          aria-label="Close voice dialog"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-app-card-hover hover:text-app-text"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Status badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-app-border bg-app-card px-3 py-1 text-xs font-medium text-app-text">
          <span
            className={`h-2 w-2 rounded-full ${
              isListening ? 'animate-pulse bg-app-accent' : 'bg-app-muted'
            }`}
          />
          {status === 'requesting' && 'Requesting microphone...'}
          {status === 'listening' && 'Listening...'}
          {status === 'stopped' && 'Recording paused'}
          {status === 'error' && 'Microphone unavailable'}
        </div>

        {/* Animated microphone centerpiece */}
        <div className="relative mb-6 flex h-24 w-24 items-center justify-center">
          {isListening && (
            <span
              className="animate-mic-ring absolute inset-0 rounded-full border border-app-border"
              aria-hidden="true"
            />
          )}
          <div
            className="flex h-20 w-20 items-center justify-center rounded-full border border-app-border bg-app-card transition-transform duration-150"
            style={{
              transform: isListening ? `scale(${1 + audioLevel * 0.08})` : 'scale(1)',
            }}
          >
            {status === 'error' ? (
              <MicOff className="h-7 w-7 text-app-muted" />
            ) : (
              <Mic className="h-7 w-7 text-app-text" />
            )}
          </div>
        </div>

        {/* Real-time style waveform & audio visualizer bars */}
        <div
          className="mb-6 flex h-16 items-center justify-center gap-1.5"
          aria-hidden="true"
        >
          {WAVE_BARS.map((bar, idx) => (
            <span
              key={idx}
              className={`w-1 rounded-full bg-app-text transition-all duration-200 ${
                isListening ? 'animate-voice-bar' : 'opacity-30'
              }`}
              style={{
                height: isListening
                  ? `${Math.max(14, Math.round(bar.height * (0.65 + audioLevel * 0.5)))}px`
                  : '12px',
                animationDelay: bar.delay,
              }}
            />
          ))}
        </div>

        {/* Transcribed text preview */}
        <div className="mb-6 w-full rounded-xl border border-app-border bg-app-card p-3.5 text-left">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wider text-app-muted">
              Transcript preview
            </span>
            {!voiceService.isSpeechRecognitionSupported() && (
              <span className="text-[10px] text-app-muted">Modular speech hook</span>
            )}
          </div>
          {errorMessage ? (
            <p className="text-xs leading-relaxed text-app-muted">{errorMessage}</p>
          ) : (
            <textarea
              rows={2}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={
                isListening
                  ? 'Speak now... live speech recognition or manual edit appears here.'
                  : 'Recording stopped. Edit transcript or insert into chat.'
              }
              className="w-full resize-none bg-transparent text-sm leading-relaxed text-app-text placeholder:text-app-muted focus:outline-none"
            />
          )}
        </div>

        {/* Action controls */}
        <div className="flex w-full items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleCancel}
            className="flex-1 rounded-xl border border-app-border bg-app-card px-4 py-2.5 text-sm font-medium text-app-muted transition-colors hover:bg-app-card-hover hover:text-app-text"
          >
            Cancel
          </button>

          {isListening ? (
            <button
              type="button"
              onClick={handleStopRecording}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-app-accent px-4 py-2.5 text-sm font-medium text-app-accent-fg transition-opacity hover:opacity-90"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Stop recording
            </button>
          ) : (
            <button
              type="button"
              onClick={handleApply}
              disabled={!transcript.trim()}
              className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-medium transition-opacity ${
                transcript.trim()
                  ? 'bg-app-accent text-app-accent-fg hover:opacity-90'
                  : 'cursor-not-allowed bg-[#292929] text-[#666666]'
              }`}
            >
              Use transcript
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
