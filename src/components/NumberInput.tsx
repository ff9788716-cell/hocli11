import { useRef } from 'react';

interface NumberInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  unit?: string;
  placeholder?: string;
  helperText?: string;
  maxChars?: number;
}

export function NumberInput({
  id,
  label,
  value,
  onChange,
  unit,
  placeholder = 'VD: 0,5 hoặc -1,2',
  helperText,
  maxChars,
}: NumberInputProps) {
  const normalizedLen = value.trim().replace(/\s+/g, '').replace('.', ',').replace('−', '-').length;
  const exceedsMax = maxChars !== undefined && normalizedLen > maxChars;
  const inputRef = useRef<HTMLInputElement>(null);

  const insertToken = (token: string) => {
    const el = inputRef.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + token + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      if (el) {
        el.focus();
        el.setSelectionRange(start + token.length, start + token.length);
      }
    });
  };

  const toggleSign = () => {
    const trimmed = value.trimStart();
    if (trimmed.startsWith('-')) {
      onChange(trimmed.slice(1));
    } else if (trimmed.startsWith('−')) {
      onChange(trimmed.slice(1));
    } else {
      onChange('-' + value);
    }
    inputRef.current?.focus();
  };

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-base font-semibold text-[var(--text-primary)]">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-h-[48px] min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3.5 text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70"
        />
        {unit && (
          <span className="shrink-0 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2.5 text-base font-semibold text-[var(--text-secondary)]">
            {unit}
          </span>
        )}
      </div>

      {/* Helper keypad for iOS decimal keyboard (missing minus & scientific notation) */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Phím nhập số nhanh">
        <button
          type="button"
          onClick={toggleSign}
          className="min-h-[44px] min-w-[56px] rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-base font-semibold text-[var(--text-primary)] hover:opacity-90"
          aria-label="Đổi dấu âm hoặc dương"
        >
          ±
        </button>
        <button
          type="button"
          onClick={() => insertToken(',')}
          className="min-h-[44px] min-w-[56px] rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-base font-semibold text-[var(--text-primary)] hover:opacity-90"
          aria-label="Chèn dấu phẩy thập phân"
        >
          ,
        </button>
        <button
          type="button"
          onClick={() => insertToken('×10^')}
          className="min-h-[44px] min-w-[72px] rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-base font-semibold text-[var(--text-primary)] hover:opacity-90"
          aria-label="Chèn nhân mười mũ"
        >
          ×10ⁿ
        </button>
      </div>

      {exceedsMax && (
        <p role="alert" className="text-sm font-semibold text-[var(--color-warn)]">
          Cảnh báo: đáp số đang dài {normalizedLen} ký tự (tối đa {maxChars} ký tự kể cả dấu - và dấu ,).
        </p>
      )}
      {helperText && <p className="text-base text-[var(--text-secondary)]">{helperText}</p>}
    </div>
  );
}
