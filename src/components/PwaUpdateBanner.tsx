import { useRegisterSW } from 'virtual:pwa-register/react';
import { useLocation } from 'react-router-dom';
import { RefreshCw, X } from 'lucide-react';

export function PwaUpdateBanner() {
  const { pathname } = useLocation();
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError(err: unknown) {
      console.warn('PWA register error:', err);
    },
  });

  // Never show update prompt or interrupt during mock exam session, custom JSON import, or admin authoring
  const isBlockedRoute =
    /^\/thi\/[^/]+/.test(pathname) || pathname === '/de-cuong' || pathname === '/quan-tri';
  if (!needRefresh || isBlockedRoute) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-3 right-3 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[var(--accent-ch1)] bg-[var(--bg-card)] p-3.5 shadow-lg md:bottom-4"
    >
      <div className="min-w-0 text-sm text-[var(--text-primary)]">
        <strong className="block">Có phiên bản mới!</strong>
        <span>Cập nhật để dùng nội dung và sửa lỗi mới nhất.</span>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => void updateServiceWorker(true)}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--accent-ch1)] px-3 text-sm font-bold text-[var(--accent-ch1-ink)]"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Cập nhật</span>
        </button>
        <button
          type="button"
          onClick={() => setNeedRefresh(false)}
          aria-label="Để sau"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
