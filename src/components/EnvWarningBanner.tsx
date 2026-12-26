import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { detectInAppBrowser, detectSafariIosNotStandalone } from '@/lib/env-detect';

export function EnvWarningBanner() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed || typeof window === 'undefined') return null;

  const params = new URLSearchParams(window.location.search);
  const preview = params.get('previewBanner');
  const ua = navigator.userAgent;
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;

  const inApp = preview === 'zalo' ? 'zalo' : preview === 'messenger' ? 'messenger' : detectInAppBrowser(ua);
  const safariRisk = preview === 'safari' ? true : detectSafariIosNotStandalone(ua, isStandalone);

  if (!inApp && !safariRisk) return null;

  const text = inApp
    ? `Bạn đang mở bằng trình duyệt trong ${inApp === 'zalo' ? 'Zalo' : 'Messenger'}. Hãy mở bằng Chrome hoặc Safari để không mất tiến độ và cài được app.`
    : 'Safari trên iPhone có thể xóa dữ liệu nếu 7 ngày không mở. Hãy thêm app vào Màn hình chính hoặc xuất file sao lưu định kỳ.';

  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-2xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] p-3.5 text-[var(--text-primary)]"
    >
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-warn)]" aria-hidden="true" />
      <p className="flex-1 text-base leading-snug">{text}</p>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[var(--text-primary)] hover:bg-black/10 dark:hover:bg-white/10"
        aria-label="Ẩn thông báo này"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
