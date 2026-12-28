import { useRef, useState } from 'react';
import { Keyboard, Trash2 } from 'lucide-react';

type ChemSymbolTab = 'arrows' | 'sub' | 'species' | 'math';

const CHEM_SYMBOL_TABS: Array<{ id: ChemSymbolTab; label: string; tokens: string[] }> = [
  {
    id: 'arrows',
    label: 'Mũi tên & ĐK',
    tokens: ['→', '⇌', '↑', '↓', 't°', '(đặc)', '(loãng)', '(as)', '(xt)', '⇒', '·', '°C', 'Δ', '≈'],
  },
  {
    id: 'sub',
    label: 'Chỉ số & Ion',
    tokens: ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉', '⁺', '⁻', '²⁺', '³⁺', '²⁻', '³⁻', '²', '³'],
  },
  {
    id: 'species',
    label: 'Công thức',
    tokens: [
      'H₂', 'O₂', 'N₂', 'NH₃', 'NH₄⁺', 'NO', 'NO₂', 'HNO₃',
      'S', 'SO₂', 'SO₃', 'H₂SO₄', 'BaSO₄', 'NaOH', 'KOH', 'H₂O', 'CO₂',
      'Cu(NO₃)₂', 'FeSO₄', 'ZnSO₄',
    ],
  },
  {
    id: 'math',
    label: 'Toán & Đơn vị',
    tokens: ['n =', 'm =', 'V =', 'C_M =', 'C% =', 'K_C =', 'pH =', 'mol', 'gam', 'g/mol', 'mL', 'L', 'M', '%', '×', '−', '/', '+'],
  },
];

interface ChemEssayPadProps {
  id: string;
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (next: string) => void;
  rows?: number;
  defaultOpenToolbar?: boolean;
}

export function ChemEssayPad({
  id,
  label = 'Bài làm / Nháp tự luận',
  placeholder = 'Ghi các bước giải, phương trình cân bằng và đơn vị tại đây...',
  value,
  onChange,
  rows = 3,
  defaultOpenToolbar = true,
}: ChemEssayPadProps) {
  const [showToolbar, setShowToolbar] = useState(defaultOpenToolbar);
  const [tab, setTab] = useState<ChemSymbolTab>('arrows');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const activeSpec = CHEM_SYMBOL_TABS.find((t) => t.id === tab) ?? CHEM_SYMBOL_TABS[0];

  const insertToken = (token: string) => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${token}`);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = value.slice(0, start) + token + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + token.length;
      el.setSelectionRange(pos, pos);
    });
  };

  return (
    <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-[var(--text-primary)]">
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowToolbar((v) => !v)}
            aria-pressed={showToolbar}
            className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
              showToolbar
                ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
            }`}
          >
            <Keyboard className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Ký hiệu</span>
          </button>
          {value.length > 0 && (
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label="Xóa bài làm"
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--color-error)]"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden sm:inline">Xóa</span>
            </button>
          )}
        </div>
      </div>

      {showToolbar && (
        <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2">
          <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
            {CHEM_SYMBOL_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                aria-pressed={tab === t.id}
                className={`min-h-[34px] rounded-lg px-2 text-[11px] font-semibold transition-colors ${
                  tab === t.id
                    ? 'bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            {activeSpec.tokens.map((tok) => (
              <button
                key={tok}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertToken(tok)}
                className="min-h-[34px] min-w-[34px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)] px-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ch1)] hover:text-[var(--accent-ch1)] active:scale-[0.98]"
              >
                {tok}
              </button>
            ))}
          </div>
        </div>
      )}

      <textarea
        ref={textareaRef}
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-3 text-sm leading-relaxed text-[var(--text-primary)]"
      />
    </div>
  );
}
