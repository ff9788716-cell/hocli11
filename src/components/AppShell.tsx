import { useMemo, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BookOpen, Calculator, Moon, Search, Sun } from 'lucide-react';
import { BottomNav } from './BottomNav';
import { Drawer } from './Drawer';
import { Formula } from './Formula';
import { OfflineBanner } from './OfflineBanner';
import { PwaUpdateBanner } from './PwaUpdateBanner';
import { UnitConverterMini } from './UnitConverterMini';
import { FORMULAS, normalizeViText } from '@/content/formulas';

interface AppShellProps {
  resolvedTheme: 'light' | 'dark';
  onToggleTheme: () => void;
  children: ReactNode;
}

const DESKTOP_LINKS = [
  { to: '/', label: 'Trang chủ', end: true },
  { to: '/hoc', label: 'Học', end: false },
  { to: '/luyen', label: 'Luyện', end: false },
  { to: '/thi', label: 'Thi thử', end: false },
  { to: '/cong-thuc', label: 'Công thức', end: false },
  { to: '/toi', label: 'Tôi', end: false },
] as const;

export function AppShell({ resolvedTheme, onToggleTheme, children }: AppShellProps) {
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'formulas' | 'unit'>('formulas');
  const [drawerQuery, setDrawerQuery] = useState('');

  const isMockExamSession = /^\/thi\/[^/]+/.test(pathname);
  const isDiagnostic = pathname === '/chan-doan';
  const isLessonView = /^\/hoc\/[^/]+\/[^/]+/.test(pathname);

  const showBottomNav = !isMockExamSession && !isDiagnostic && !isLessonView;
  const showHelpTools = !isMockExamSession && !isDiagnostic;

  const drawerFormulas = useMemo(() => {
    const q = normalizeViText(drawerQuery.trim());
    if (!q) return FORMULAS;
    return FORMULAS.filter((f) =>
      normalizeViText(`${f.title} ${f.condition ?? ''} ${f.trap ?? ''}`).includes(q),
    );
  }, [drawerQuery]);

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      <OfflineBanner />

      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg-card)]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3 py-2 sm:px-4">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-xl px-1.5 font-bold text-[var(--text-primary)]"
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-ch1)] text-lg font-bold text-[var(--accent-ch1-ink)]"
              aria-hidden="true"
            >
              λ
            </span>
            <span className="truncate text-base sm:text-lg">Vật Lí 11</span>
          </Link>

          {!isMockExamSession && (
            <nav aria-label="Điều hướng máy tính" className="hidden items-center gap-1 md:flex">
              {DESKTOP_LINKS.map(({ to, label, end }) => (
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

          <div className="flex items-center gap-1.5">
            {showHelpTools && (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 text-base font-semibold text-[var(--text-primary)] hover:opacity-90"
                aria-label="Mở sổ tay công thức nhanh"
                title="Sổ công thức & Đổi đơn vị"
              >
                <Calculator className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Sổ CT</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:opacity-90"
              aria-label={resolvedTheme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              title={resolvedTheme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Moon className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main
        className={`mx-auto max-w-4xl px-3 pt-4 sm:px-4 sm:pt-6 ${
          showBottomNav ? 'pb-28 md:pb-10' : 'pb-10'
        }`}
      >
        {children}
      </main>

      {showBottomNav && <BottomNav />}
      <PwaUpdateBanner />

      {showHelpTools && (
        <Drawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          title="Sổ tay & Đổi đơn vị nhanh"
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDrawerTab('formulas')}
                aria-pressed={drawerTab === 'formulas'}
                className={`min-h-[44px] rounded-xl border px-3 text-sm font-bold ${
                  drawerTab === 'formulas'
                    ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                    : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                Công thức ({FORMULAS.length})
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab('unit')}
                aria-pressed={drawerTab === 'unit'}
                className={`min-h-[44px] rounded-xl border px-3 text-sm font-bold ${
                  drawerTab === 'unit'
                    ? 'border-[var(--accent-ch2)] bg-[var(--accent-ch2-soft)] text-[var(--accent-ch2)]'
                    : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                Đổi đơn vị
              </button>
            </div>

            {drawerTab === 'unit' ? (
              <UnitConverterMini />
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
                    placeholder="Tìm nhanh công thức..."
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
                        <span className="text-xs font-semibold text-[var(--text-secondary)]">
                          {item.chapter.toUpperCase()}
                        </span>
                      </div>
                      <Formula latex={item.latex} block />
                      {item.trap && (
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">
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
