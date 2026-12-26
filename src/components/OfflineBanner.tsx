import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 border-b border-[var(--color-warn)] bg-[var(--color-warn-soft)] px-4 py-2 text-base font-medium text-[var(--color-warn)]"
    >
      <WifiOff className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span>Đang học ngoại tuyến — tiến độ vẫn lưu an toàn trên máy</span>
    </div>
  );
}
