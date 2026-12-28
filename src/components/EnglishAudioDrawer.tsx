import { Gauge, Square, Volume2 } from 'lucide-react';
import { Drawer } from '@/components/Drawer';
import { isStarredVoice, useEnglishAudio } from '@/subjects/anh11/audio';

interface EnglishAudioDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function EnglishAudioDrawer({ open, onClose }: EnglishAudioDrawerProps) {
  const { prefs, voices, supported, setAccent, setRate, setVoiceName, speak, stop } =
    useEnglishAudio();

  return (
    <Drawer open={open} onClose={onClose} title="Audio Studio · Tiếng Anh 11">
      <div className="space-y-5">
        <p className="text-sm text-[var(--text-secondary)]">
          Chọn giọng đọc <strong>Bản xứ</strong> (tốc độ tự nhiên) hoặc bấm{' '}
          <strong>Đọc chậm</strong> (0.72x rõ từng âm tiết). Hoạt động offline bằng bộ giọng trên máy.
        </p>

        {!supported && (
          <div className="rounded-xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] p-3 text-sm font-medium text-[var(--color-warn)]">
            Trình duyệt hiện tại không hỗ trợ đọc tự động (Web Speech API).
          </div>
        )}

        <div className="space-y-2">
          <span className="block text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
            1. Giọng vùng miền
          </span>
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--bg-subtle)] p-1">
            <button
              type="button"
              onClick={() => setAccent('en-US')}
              aria-pressed={prefs.accent === 'en-US'}
              className={`min-h-[44px] rounded-lg px-2 text-sm font-bold transition-colors ${
                prefs.accent === 'en-US'
                  ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Anh-Mỹ (US)
            </button>
            <button
              type="button"
              onClick={() => setAccent('en-GB')}
              aria-pressed={prefs.accent === 'en-GB'}
              className={`min-h-[44px] rounded-lg px-2 text-sm font-bold transition-colors ${
                prefs.accent === 'en-GB'
                  ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Anh-Anh (UK)
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="en-voice-select"
            className="block text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]"
          >
            2. Giọng đọc trên thiết bị
          </label>
          <select
            id="en-voice-select"
            value={prefs.voiceName || (voices[0]?.name ?? '')}
            onChange={(e) => setVoiceName(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-sm font-medium text-[var(--text-primary)]"
          >
            {voices.length === 0 ? (
              <option value="">Giọng mặc định trình duyệt</option>
            ) : (
              voices.map((v) => (
                <option key={`${v.name}-${v.lang}`} value={v.name}>
                  {v.name} ({v.lang}){isStarredVoice(v.name) ? ' · Đề xuất' : ''}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
            <label htmlFor="en-rate-slider">3. Tốc độ Bản xứ</label>
            <span className="text-sm text-[var(--accent-ch1)]">{prefs.rate.toFixed(2)}x</span>
          </div>
          <input
            id="en-rate-slider"
            type="range"
            min={0.6}
            max={1.2}
            step={0.05}
            value={prefs.rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="h-2 w-full cursor-pointer accent-[var(--accent-ch1)]"
          />
          <div className="flex justify-between text-xs text-[var(--text-secondary)]">
            <span>Chậm (0.6x)</span>
            <span>Chuẩn (0.95x)</span>
            <span>Nhanh (1.2x)</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={() =>
              speak('Hello! Welcome to Grade 11 Global Success English review.', false)
            }
            className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-ch1)] px-2 text-xs font-bold text-[var(--accent-ch1-ink)]"
          >
            <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Thử giọng</span>
          </button>
          <button
            type="button"
            onClick={() =>
              speak('Hello! Welcome to Grade 11 Global Success English review.', true)
            }
            className="inline-flex min-h-[48px] items-center justify-center gap-1 rounded-xl border border-[var(--color-success)] bg-[var(--color-success-soft)] px-2 text-xs font-bold text-[var(--color-success)]"
          >
            <Gauge className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Đọc chậm</span>
          </button>
          <button
            type="button"
            onClick={stop}
            className="inline-flex min-h-[48px] items-center justify-center gap-1 rounded-xl border border-[var(--color-error)] bg-[var(--color-error-soft)] px-2 text-xs font-bold text-[var(--color-error)]"
          >
            <Square className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Dừng</span>
          </button>
        </div>
      </div>
    </Drawer>
  );
}
