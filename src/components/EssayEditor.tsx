import { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  FileText,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { RichText } from '@/components/RichText';
import type { RubricItem } from '@/content/schemas';
import {
  analyzePartFormat,
  detectRawShorthands,
  normalizePhysicsNotation,
  type EssayCheckSummary,
} from '@/lib/essay-checker';
import { formatNumberVN } from '@/lib/number-parse';

type SymbolTab = 'greek' | 'math' | 'vars' | 'units';

const SYMBOL_TABS: { id: SymbolTab; label: string; tokens: string[] }[] = [
  {
    id: 'greek',
    label: 'Ký hiệu',
    tokens: ['λ', 'ω', 'φ', 'Δ', 'π', 'μ', 'Ω', 'ξ', 'ε', 'α', '⇒', '→', '≈', '±', '°'],
  },
  {
    id: 'math',
    label: 'Toán/Mũ',
    tokens: ['=', '−', '×', '·', '/', '√(', '²', '³', '⁻¹', '×10^', '(', ')'],
  },
  {
    id: 'vars',
    label: 'Đại lượng',
    tokens: [
      'A', 'T', 'f', 'v_max', 'a_max', 'W_đ', 'W_t', 'u_M', 'i', 'x_s', 'x_t',
      'E', 'U', 'C', 'Q', 'I', 'R', 'P', 'H',
    ],
  },
  {
    id: 'units',
    label: 'Đơn vị',
    tokens: [
      'm', 'cm', 'mm', 'μm', 'nm', 's', 'Hz', 'm/s', 'cm/s', 'm/s²', 'rad/s', 'rad',
      'kg', 'J', 'mJ', 'MJ', 'kWh', 'N', 'V/m', 'V', 'C', 'μC', 'F', 'μF',
      'A', 'Ω', 'W', '%', 'đồng',
    ],
  },
];

interface EssayEditorProps {
  questionId: string;
  rubric?: RubricItem[];
  partDrafts: Record<string, string>;
  onChangePart: (label: string, nextValue: string) => void;
  onNormalizeAll?: () => void;
  readOnly?: boolean;
  hideCriteria?: boolean;
  checkSummary?: EssayCheckSummary | null;
}

export function EssayEditor({
  questionId,
  rubric,
  partDrafts,
  onChangePart,
  onNormalizeAll,
  readOnly = false,
  hideCriteria = false,
  checkSummary = null,
}: EssayEditorProps) {
  const parts =
    rubric && rubric.length > 0
      ? rubric
      : [{ label: 'Bài làm', level: 'hieu' as const, criterion: '', points: 1.5 }];

  const [symbolTab, setSymbolTab] = useState<SymbolTab>('greek');
  const [activeLabel, setActiveLabel] = useState<string>(parts[0].label);
  const [showPreview, setShowPreview] = useState(false);
  const textareaRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});

  const safeActiveLabel = parts.some((p) => p.label === activeLabel) ? activeLabel : parts[0].label;
  const activeTabSpec = SYMBOL_TABS.find((t) => t.id === symbolTab) ?? SYMBOL_TABS[0];

  const shorthandCount = parts.reduce(
    (sum, p) => sum + detectRawShorthands(partDrafts[p.label] ?? '').length,
    0,
  );

  const insertToken = (tok: string) => {
    const label = safeActiveLabel;
    const current = partDrafts[label] ?? '';
    const el = textareaRefs.current[label];
    const start = el?.selectionStart ?? current.length;
    const end = el?.selectionEnd ?? current.length;
    const next = current.slice(0, start) + tok + current.slice(end);
    onChangePart(label, next);
    requestAnimationFrame(() => {
      const ref = textareaRefs.current[label];
      if (ref) {
        ref.focus();
        const nextPos = start + tok.length;
        ref.setSelectionRange(nextPos, nextPos);
      }
    });
  };

  const handleInsertTemplate = () => {
    const label = safeActiveLabel;
    const current = (partDrafts[label] ?? '').trim();
    const template = 'CT: \nThay số: \nĐáp số: ';
    const next = current ? `${current}\n${template}` : template;
    onChangePart(label, next);
    requestAnimationFrame(() => {
      textareaRefs.current[label]?.focus();
    });
  };

  const handleNormalizeClick = () => {
    if (onNormalizeAll) {
      onNormalizeAll();
      return;
    }
    for (const p of parts) {
      const raw = partDrafts[p.label] ?? '';
      if (raw) onChangePart(p.label, normalizePhysicsNotation(raw));
    }
  };

  return (
    <div className="space-y-3">
      {/* Compact Physics Symbol & Unit Keypad (hidden in readOnly post-exam review) */}
      {!readOnly && (
        <div className="space-y-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5 text-xs font-semibold text-[var(--text-secondary)]">
            <span>
              Chèn vào: <strong className="text-[var(--accent-ch1)]">Ý {safeActiveLabel}</strong>
            </span>
            <span className="hidden sm:inline">Gõ được cả lambda, pi, um, Ohm, m/s^2</span>
          </div>

          <div
            className="grid grid-cols-4 gap-1 rounded-xl bg-[var(--bg-card)] p-1"
            role="tablist"
            aria-label="Nhóm ký hiệu Vật lí"
          >
            {SYMBOL_TABS.map((tab) => {
              const active = symbolTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSymbolTab(tab.id)}
                  className={`min-h-[44px] rounded-lg px-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label={`Phím ${activeTabSpec.label}`}>
            {activeTabSpec.tokens.map((tok) => (
              <button
                key={tok}
                type="button"
                onClick={() => insertToken(tok)}
                className="min-h-[44px] min-w-[44px] shrink-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 font-mono text-sm font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ch1)] active:scale-95"
              >
                {tok}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={handleNormalizeClick}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                shorthandCount > 0
                  ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Chuẩn hóa ký hiệu</span>
              {shorthandCount > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--accent-ch1)] px-1 text-[11px] font-bold text-[var(--accent-ch1-ink)]">
                  {shorthandCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleInsertTemplate}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-ch1)]"
            >
              <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
              <span>Chèn mẫu 3 bước</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              aria-pressed={showPreview}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                showPreview
                  ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)]'
              }`}
            >
              <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Xem chuẩn</span>
            </button>
          </div>
        </div>
      )}

      {/* Structured Sub-Part Inputs */}
      <div className="space-y-3">
        {parts.map((part) => {
          const val = partDrafts[part.label] ?? '';
          const partCheck = checkSummary?.parts.find((cp) => cp.label === part.label);
          const tips = !readOnly && val.trim() ? analyzePartFormat(val) : [];
          const normalized = normalizePhysicsNotation(val);
          const isFocused = !readOnly && safeActiveLabel === part.label;

          return (
            <div
              key={part.label}
              className={`space-y-2 rounded-2xl border p-3 transition-colors ${
                isFocused
                  ? 'border-[var(--accent-ch1)] bg-[var(--bg-card)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-card)]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={`essay-${questionId}-${part.label}`}
                  className="text-sm font-bold text-[var(--text-primary)]"
                >
                  Ý {part.label} ({formatNumberVN(part.points, 2)}đ)
                </label>

                {partCheck ? (
                  <span
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-bold ${
                      partCheck.status === 'pass'
                        ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                        : partCheck.status === 'partial'
                          ? 'bg-[var(--color-warn-soft)] text-[var(--color-warn)]'
                          : 'bg-[var(--color-error-soft)] text-[var(--color-error)]'
                    }`}
                  >
                    {partCheck.status === 'pass' ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Khớp số &amp; đơn vị</span>
                      </>
                    ) : partCheck.status === 'partial' ? (
                      <>
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Cần kiểm tra lại</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{partCheck.status === 'empty' ? 'Chưa làm' : 'Chưa đạt'}</span>
                      </>
                    )}
                  </span>
                ) : (
                  <span
                    className={`rounded-lg px-2 py-0.5 text-xs font-semibold ${
                      val.trim()
                        ? 'bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {val.trim() ? 'Đã viết' : 'Trống'}
                  </span>
                )}
              </div>

              {readOnly ? (
                <div className="whitespace-pre-wrap rounded-xl bg-[var(--bg-subtle)]/70 p-2.5 text-sm text-[var(--text-primary)]">
                  {val.trim() ? normalized : <span className="italic text-[var(--text-secondary)]">(Chưa viết ý này)</span>}
                </div>
              ) : (
                <textarea
                  ref={(el) => {
                    textareaRefs.current[part.label] = el;
                  }}
                  id={`essay-${questionId}-${part.label}`}
                  rows={3}
                  value={val}
                  onFocus={() => setActiveLabel(part.label)}
                  onChange={(e) => onChangePart(part.label, e.target.value)}
                  placeholder={`Ghi công thức, thay số và đơn vị cho ý ${part.label}...`}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70"
                />
              )}

              {/* Optional normalized live preview */}
              {!readOnly && showPreview && val.trim() && (
                <div className="rounded-xl bg-[var(--bg-subtle)]/70 px-3 py-2 text-sm text-[var(--text-primary)]">
                  <div className="mb-0.5 text-[11px] font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                    Bản hiển thị chuẩn:
                  </div>
                  <div className="whitespace-pre-wrap font-medium">{normalized}</div>
                </div>
              )}

              {/* Gentle live format reminders while typing */}
              {!readOnly && tips.length > 0 && (
                <div className="space-y-1">
                  {tips.map((tip, i) => (
                    <div
                      key={i}
                      className={`flex items-start gap-1.5 rounded-lg px-2.5 py-1.5 text-xs ${
                        tip.kind === 'unit'
                          ? 'bg-[var(--color-warn-soft)] text-[var(--color-warn)]'
                          : 'bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                      }`}
                    >
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{tip.message}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Post-check diagnostic feedback */}
              {partCheck && (partCheck.matchedItems.length > 0 || partCheck.issues.length > 0) && (
                <div className="space-y-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-2.5 text-xs">
                  {partCheck.matchedItems.map((m, idx) => (
                    <div key={`ok-${idx}`} className="flex items-start gap-1.5 font-semibold text-[var(--color-success)]">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{m}</span>
                    </div>
                  ))}
                  {partCheck.issues.map((iss, idx) => (
                    <div key={`iss-${idx}`} className="flex items-start gap-1.5 font-semibold text-[var(--color-warn)]">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{iss}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Criteria hint ONLY when allowed (never during active mock exam!) */}
              {!hideCriteria && !readOnly && part.criterion && (
                <p className="sr-only">
                  <RichText text={part.criterion} />
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
