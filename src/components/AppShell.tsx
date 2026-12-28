import { Suspense, lazy, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BookOpen, Calculator, Headphones, Moon, Search, Sun } from 'lucide-react';
import { BottomNav } from './BottomNav';
import { Drawer } from './Drawer';
import { EnglishAudioDrawer } from './EnglishAudioDrawer';
import { Formula } from './Formula';
import { OfflineBanner } from './OfflineBanner';
import { PwaUpdateBanner } from './PwaUpdateBanner';
import { SubjectSwitcher } from './SubjectSwitcher';
import { UnitConverterMini } from './UnitConverterMini';
import { TOPIC_LABELS } from '@/content/curriculum';
import { FORMULAS, normalizeViText } from '@/content/formulas';
import { useActiveSubject } from '@/hooks/useActiveSubject';
import { FONT_SCALE_OPTIONS, stepFontScaleValue, type FontScale } from '@/hooks/useTheme';
import { useEnglishAudio } from '@/subjects/anh11/audio';

const Casio580Calculator = lazy(() =>
  import('./Casio580Calculator').then((m) => ({ default: m.Casio580Calculator })),
);

interface AppShellProps {
  resolvedTheme: 'light' | 'dark';
  onToggleTheme: () => void;
  fontScale: FontScale;
  onChangeFontScale: (scale: FontScale) => void;
  children: ReactNode;
}

const PHYSICS_DESKTOP_LINKS = [
  { to: '/', label: 'Trang chủ', end: true },
  { to: '/hoc', label: 'Học', end: false },
  { to: '/luyen', label: 'Luyện', end: false },
  { to: '/thi', label: 'Thi thử', end: false },
  { to: '/cong-thuc', label: 'Công thức', end: false },
  { to: '/toi', label: 'Tôi', end: false },
] as const;

const ENGLISH_DESKTOP_LINKS = [
  { to: '/anh', label: 'Trang chủ', end: true },
  { to: '/anh/hoc', label: 'Học', end: false },
  { to: '/anh/luyen', label: 'Luyện', end: false },
  { to: '/anh/thi', label: 'Thi thử', end: false },
  { to: '/anh/tu-vung', label: 'Từ vựng', end: false },
  { to: '/toi', label: 'Tôi', end: false },
] as const;

const CHEMISTRY_DESKTOP_LINKS = [
  { to: '/hoa', label: 'Trang chủ', end: true },
  { to: '/hoa/hoc', label: 'Học', end: false },
  { to: '/hoa/ly-thuyet', label: 'Flashcard', end: false },
  { to: '/hoa/luyen', label: 'Luyện', end: false },
  { to: '/hoa/tu-luan', label: 'Tự luận', end: false },
  { to: '/hoa/thi', label: 'Thi thử', end: false },
  { to: '/toi', label: 'Tôi', end: false },
] as const;

export function AppShell({
  resolvedTheme,
  onToggleTheme,
  fontScale,
  onChangeFontScale,
  children,
}: AppShellProps) {
  const { pathname } = useLocation();
  const subject = useActiveSubject();
  const isEnglish = subject.id === 'anh11';
  const desktopLinks =
    subject.id === 'anh11'
      ? ENGLISH_DESKTOP_LINKS
      : subject.id === 'hoa11'
        ? CHEMISTRY_DESKTOP_LINKS
        : PHYSICS_DESKTOP_LINKS;
  const { prefs: audioPrefs } = useEnglishAudio();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [audioDrawerOpen, setAudioDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'formulas' | 'unit' | 'casio'>('formulas');
  const [drawerQuery, setDrawerQuery] = useState('');
  const [fontOpen, setFontOpen] = useState(false);
  const fontMenuRef = useRef<HTMLDivElement>(null);

  const isMockExamSession = /^\/thi\/[^/]+/.test(pathname);
  const isDiagnostic = pathname === '/chan-doan';
  const isPhysicsLessonView = /^\/hoc\/[^/]+\/[^/]+/.test(pathname);

  const showBottomNav = !isMockExamSession && !isDiagnostic && !isPhysicsLessonView;
  const showHelpTools = !isMockExamSession && !isDiagnostic && subject.hasFormulaTools;
  const showAudioTool = !isMockExamSession && isEnglish;

  const currentPx = FONT_SCALE_OPTIONS.find((o) => o.value === fontScale)?.px ?? 16;

  useEffect(() => {
    if (!fontOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (fontMenuRef.current && !fontMenuRef.current.contains(e.target as Node)) {
        setFontOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [fontOpen]);

  const drawerFormulas = useMemo(() => {
    const q = normalizeViText(drawerQuery.trim());
    if (!q) return FORMULAS;
    return FORMULAS.filter((f) =>
      normalizeViText(`${f.title} ${TOPIC_LABELS[f.topicId] ?? ''} ${f.condition ?? ''} ${f.trap ?? ''}`).includes(q),
    );
  }, [drawerQuery]);

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      <OfflineBanner />

      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          <SubjectSwitcher disabled={isMockExamSession} />

          {!isMockExamSession && (
            <nav aria-label="Điều hướng máy tính" className="hidden items-center gap-1 md:flex">
              {desktopLinks.map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `inline-flex min-h-[44px] items-center rounded-xl px-3 text-base font-semibold transition-colors ${
                      isActive
                        ? 'bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
          )}

          <div className="relative flex shrink-0 items-center gap-1" ref={fontMenuRef}>
            {showHelpTools && (
              <button
                type="button"
                onClick={() => {
                  setFontOpen(false);
                  setDrawerOpen(true);
                }}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 text-base font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border)]"
                aria-label="Mở sổ tay công thức, đổi đơn vị và máy tính Casio 580"
                title="Sổ CT · Đổi đơn vị · Casio 580"
              >
                <Calculator className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Sổ CT</span>
              </button>
            )}

            {showAudioTool && (
              <button
                type="button"
                onClick={() => {
                  setFontOpen(false);
                  setAudioDrawerOpen(true);
                }}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ch1)]"
                aria-label="Mở Audio Studio (giọng Anh-Mỹ và Anh-Anh)"
                title="Audio Studio · Giọng bản xứ & đọc chậm"
              >
                <Headphones className="h-5 w-5 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
                <span className="rounded bg-[var(--accent-ch1)] px-1 py-0.5 text-[10px] font-bold text-[var(--accent-ch1-ink)]">
                  {audioPrefs.accent === 'en-US' ? 'US' : 'UK'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setFontOpen((v) => !v)}
              aria-expanded={fontOpen}
              aria-label={`Chỉnh cỡ chữ (hiện tại ${currentPx}px)`}
              title={`Cỡ chữ: ${currentPx}px`}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border px-1.5 text-sm font-bold transition-colors ${
                fontOpen
                  ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--border)]'
              }`}
            >
              Aa
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] transition-colors hover:border-[var(--border)]"
              aria-label={resolvedTheme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              title={resolvedTheme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Moon className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            {fontOpen && (
              <div
                role="dialog"
                aria-label="Chọn cỡ chữ hiển thị"
                className="fixed right-2 top-[64px] z-40 w-[calc(100vw-16px)] max-w-[320px] space-y-2.5 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-3 shadow-sm sm:absolute sm:right-0 sm:top-[52px]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--text-primary)]">
                    Cỡ chữ: <span className="text-[var(--accent-ch1)]">{currentPx}px</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onChangeFontScale(stepFontScaleValue(fontScale, -1))}
                      disabled={fontScale === FONT_SCALE_OPTIONS[0].value}
                      aria-label="Giảm cỡ chữ"
                      className="min-h-[44px] min-w-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-sm font-bold text-[var(--text-primary)] disabled:opacity-40"
                    >
                      A−
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeFontScale(stepFontScaleValue(fontScale, 1))}
                      disabled={fontScale === FONT_SCALE_OPTIONS[FONT_SCALE_OPTIONS.length - 1].value}
                      aria-label="Tăng cỡ chữ"
                      className="min-h-[44px] min-w-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-sm font-bold text-[var(--text-primary)] disabled:opacity-40"
                    >
                      A+
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {FONT_SCALE_OPTIONS.map((opt) => {
                    const active = opt.value === fontScale;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onChangeFontScale(opt.value)}
                        aria-pressed={active}
                        className={`min-h-[44px] rounded-xl border px-1 text-center text-xs font-bold ${
                          active
                            ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                            : 'border-[var(--border)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                        }`}
                      >
                        {opt.px}px
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <main
        className={`mx-auto max-w-5xl px-4 pt-5 sm:px-6 sm:pt-7 ${
          showBottomNav ? 'pb-28 md:pb-12' : 'pb-12'
        }`}
      >
        {children}
      </main>

      {showBottomNav && <BottomNav subjectId={subject.id} />}
      <PwaUpdateBanner />

      {showAudioTool && (
        <EnglishAudioDrawer open={audioDrawerOpen} onClose={() => setAudioDrawerOpen(false)} />
      )}

      {showHelpTools && (
        <Drawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          title="Sổ tay · Đổi đơn vị · Casio 580"
        >
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
              <button
                type="button"
                onClick={() => setDrawerTab('formulas')}
                aria-pressed={drawerTab === 'formulas'}
                className={`min-h-[44px] rounded-lg px-1.5 text-xs font-semibold transition-colors ${
                  drawerTab === 'formulas'
                    ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Công thức
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab('unit')}
                aria-pressed={drawerTab === 'unit'}
                className={`min-h-[44px] rounded-lg px-1.5 text-xs font-semibold transition-colors ${
                  drawerTab === 'unit'
                    ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Đổi đơn vị
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab('casio')}
                aria-pressed={drawerTab === 'casio'}
                className={`min-h-[44px] rounded-lg px-1.5 text-xs font-semibold transition-colors ${
                  drawerTab === 'casio'
                    ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Casio 580
              </button>
            </div>

            {drawerTab === 'unit' ? (
              <UnitConverterMini />
            ) : drawerTab === 'casio' ? (
              <Suspense
                fallback={
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-center text-sm text-[var(--text-secondary)]">
                    Đang tải Casio fx-580VN X...
                  </div>
                }
              >
                <Casio580Calculator />
              </Suspense>
            ) : (
              <>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={drawerQuery}
                    onChange={(e) => setDrawerQuery(e.target.value)}
                    placeholder={`Tìm trong ${FORMULAS.length} công thức...`}
                    aria-label="Tìm nhanh công thức"
                    className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] pl-9 pr-3 text-base text-[var(--text-primary)]"
                  />
                </div>
                <div className="space-y-3">
                  {drawerFormulas.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3"
                    >
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="text-base font-bold text-[var(--text-primary)]">{item.title}</span>
                        <span className="shrink-0 text-xs font-semibold text-[var(--text-secondary)]">
                          {item.chapter.toUpperCase()}
                        </span>
                      </div>
                      <Formula latex={item.latex} block />
                      {item.derived && item.derived.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-2">
                          {item.derived.map((d, idx) => (
                            <span
                              key={idx}
                              className="max-w-full overflow-x-auto rounded-lg bg-[var(--bg-subtle)] px-2 py-1 text-xs"
                            >
                              <Formula latex={d} />
                            </span>
                          ))}
                        </div>
                      )}
                      {item.trap && (
                        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                          <strong>Bẫy:</strong> {item.trap}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}

            <Link
              to="/cong-thuc"
              onClick={() => setDrawerOpen(false)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-ch1)] px-4 text-base font-semibold text-[var(--accent-ch1-ink)]"
            >
              <BookOpen className="h-5 w-5" aria-hidden="true" />
              <span>Mở toàn trang Sổ công thức</span>
            </Link>
          </div>
        </Drawer>
      )}
    </div>
  );
}
