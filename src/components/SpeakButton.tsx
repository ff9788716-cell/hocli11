import { useEffect, useState, type MouseEvent } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { isTtsSupported, speakVietnamese, stopSpeaking } from '@/lib/tts';

interface SpeakButtonProps {
  text: string;
  label?: string;
  rate?: number;
  compact?: boolean;
}

export function SpeakButton({
  text,
  label = 'Đọc to',
  rate = 1,
  compact = false,
}: SpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (speaking) stopSpeaking();
    };
  }, [speaking]);

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setErrMsg(null);
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }

    if (!isTtsSupported()) {
      setErrMsg('Thiết bị chưa hỗ trợ TTS');
      return;
    }

    const ok = speakVietnamese(text, {
      rate,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: (msg) => {
        setSpeaking(false);
        setErrMsg(msg);
      },
    });
    if (ok) setSpeaking(true);
  };

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleClick}
        onKeyDown={(e) => e.stopPropagation()}
        aria-pressed={speaking}
        aria-label={speaking ? 'Dừng đọc' : label}
        className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition-colors ${
          speaking
            ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
            : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:opacity-90'
        } ${compact ? 'min-w-[44px] px-2.5' : ''}`}
      >
        {speaking ? (
          <Square className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>{speaking ? 'Dừng' : label}</span>
      </button>
      {errMsg && <span className="text-xs text-[var(--color-warn)]">{errMsg}</span>}
    </span>
  );
}
