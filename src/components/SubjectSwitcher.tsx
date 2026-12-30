import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronDown } from 'lucide-react';
import { useActiveSubject } from '@/hooks/useActiveSubject';
import {
  COMING_SOON_SUBJECTS,
  EXTERNAL_SUBJECTS,
  LAST_SUBJECT_KEY,
  SUBJECTS,
  type SubjectId,
} from '@/subjects/registry';

interface SubjectSwitcherProps {
  disabled?: boolean;
}

const BADGE_COLORS: Record<SubjectId, string> = {
  vatli11: 'bg-[#2563eb] text-white',
  anh11: 'bg-[#c2410c] text-white',
  hoa11: 'bg-[#0f766e] text-white',
};

export function SubjectSwitcher({ disabled = false }: SubjectSwitcherProps) {
  const subject = useActiveSubject();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const glyphTextSize = subject.glyph.length > 1 ? 'text-xs' : 'text-lg';

  if (disabled) {
    return (
      <span className="inline-flex min-h-[44px] min-w-0 items-center gap-2 rounded-xl px-1 font-bold text-[var(--text-primary)]">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-ch1)] font-bold text-[var(--accent-ch1-ink)] ${glyphTextSize}`}
          aria-hidden="true"
        >
          {subject.glyph}
        </span>
        <span className="truncate text-base sm:text-lg">{subject.shortName}</span>
      </span>
    );
  }

  const handleSelect = (id: SubjectId, homePath: string) => {
    try {
      localStorage.setItem(LAST_SUBJECT_KEY, id);
    } catch {
      // ignore storage errors
    }
    setOpen(false);
    navigate(homePath);
  };

  return (
    <div className="relative min-w-0" ref={wrapRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Lớp 11 — Chọn môn học (đang chọn ${subject.name})`}
        className="inline-flex min-h-[44px] max-w-full items-center gap-2 rounded-xl px-1 font-bold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
      >
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-ch1)] font-bold text-[var(--accent-ch1-ink)] ${glyphTextSize}`}
          aria-hidden="true"
        >
          {subject.glyph}
        </span>
        <span className="min-w-0 text-left leading-tight">
          <span className="block truncate text-[10px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            Lớp 11
          </span>
          <span className="block truncate text-sm font-bold text-[var(--text-primary)] sm:text-base">
            {subject.shortName}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Chọn môn học Lớp 11"
          className="fixed left-2 top-[64px] z-40 w-[calc(100vw-16px)] max-w-[320px] space-y-1.5 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-2 shadow-sm sm:absolute sm:left-0 sm:top-[52px]"
        >
          <div className="px-2.5 pt-1 text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
            Lớp 11 · Chọn môn
          </div>
          {SUBJECTS.map((s) => {
            const active = s.id === subject.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-current={active ? 'true' : undefined}
                onClick={() => handleSelect(s.id, s.homePath)}
                className={`flex min-h-[52px] w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                  active
                    ? 'bg-[var(--accent-ch1-soft)] text-[var(--text-primary)]'
                    : 'text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-bold ${
                      s.glyph.length > 1 ? 'text-xs' : 'text-lg'
                    } ${BADGE_COLORS[s.id]}`}
                    aria-hidden="true"
                  >
                    {s.glyph}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-[var(--text-primary)]">
                      {s.name}
                    </span>
                    <span className="block truncate text-xs text-[var(--text-secondary)]">
                      {s.bookLabel}
                    </span>
                  </span>
                </span>
                {active && (
                  <Check className="h-5 w-5 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
                )}
              </button>
            );
          })}

          {EXTERNAL_SUBJECTS.map((es) => (
            <a
              key={es.id}
              href={es.href}
              onClick={() => {
                try {
                  localStorage.setItem(LAST_SUBJECT_KEY, es.id);
                } catch {
                  // ignore storage errors
                }
                setOpen(false);
              }}
              className="flex min-h-[52px] w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg font-bold ${es.badgeClass}`}
                  aria-hidden="true"
                >
                  {es.glyph}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-[var(--text-primary)]">
                    {es.name}
                  </span>
                  <span className="block truncate text-xs text-[var(--text-secondary)]">
                    {es.bookLabel}
                  </span>
                </span>
              </span>
            </a>
          ))}

          {COMING_SOON_SUBJECTS.map((cs) => (
            <button
              key={cs.name}
              type="button"
              disabled
              className="flex min-h-[52px] w-full cursor-not-allowed items-center gap-2.5 rounded-xl px-2.5 py-2 text-left opacity-55"
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-lg font-bold text-[var(--text-secondary)]"
                aria-hidden="true"
              >
                {cs.glyph}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold text-[var(--text-secondary)]">
                  {cs.name}
                </span>
                <span className="block truncate text-xs text-[var(--text-secondary)]">
                  Sắp có
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
