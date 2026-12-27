import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Lock, ShieldCheck, Smartphone } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import {
  formatShortDeviceId,
  getOrCreateDeviceId,
  getStoredAccountSync,
  lookupDeviceAccountOnline,
  registerDeviceAccount,
  restoreAccountFromDb,
  type LocalAccount,
} from '@/lib/account';

interface AccountGateProps {
  children: ReactNode;
}

export function AccountGate({ children }: AccountGateProps) {
  const [account, setAccount] = useState<LocalAccount | null>(() => getStoredAccountSync());
  const [checking, setChecking] = useState<boolean>(() => getStoredAccountSync() === null);
  const [username, setUsername] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [boundHint, setBoundHint] = useState<string | null>(null);
  const [deviceId] = useState<string>(() => getOrCreateDeviceId());

  useEffect(() => {
    if (account) {
      setChecking(false);
      return;
    }
    let cancelled = false;
    void (async () => {
      const fromDb = await restoreAccountFromDb();
      if (cancelled) return;
      if (fromDb) {
        setAccount(fromDb);
        setChecking(false);
        return;
      }
      const fromServer = await lookupDeviceAccountOnline();
      if (cancelled) return;
      if (fromServer) {
        setAccount(fromServer);
      }
      setChecking(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [account]);

  if (account) {
    return <>{children}</>;
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-page)] px-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-4 text-sm font-medium text-[var(--text-secondary)]">
          Đang kiểm tra tài khoản thiết bị...
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setBoundHint(null);
    setSubmitting(true);
    const res = await registerDeviceAccount(username);
    setSubmitting(false);
    if (res.ok) {
      setAccount(res.account);
      return;
    }
    setError(res.error);
    if (res.boundUsername) {
      setBoundHint(res.boundUsername);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-page)] px-4 py-8 text-[var(--text-primary)]">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center">
          <div
            className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-ch1)] text-white shadow-sm"
            aria-hidden="true"
          >
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Đăng nhập cố định thiết bị
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Mỗi thiết bị chỉ gắn cố định với <strong>1 tên đăng nhập duy nhất</strong>. Sau lần đăng nhập đầu tiên, em có thể học offline bình thường.
          </p>
        </div>

        <Card className="space-y-4">
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="device-username-input"
                className="block text-sm font-bold text-[var(--text-primary)]"
              >
                Tên đăng nhập
              </label>
              <input
                id="device-username-input"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="VD: minh_anh_11a1"
                autoComplete="username"
                autoFocus
                maxLength={30}
                required
                className="min-h-[48px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70"
              />
              <p className="text-xs text-[var(--text-secondary)]">
                3–30 ký tự (chữ cái, số, khoảng trắng, dấu chấm, gạch ngang hoặc gạch dưới). Không dùng email hay số điện thoại.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="space-y-2 rounded-xl border border-[var(--color-error)] bg-[var(--color-error-soft)] p-3 text-sm font-medium text-[var(--color-error)]"
              >
                <p>{error}</p>
                {boundHint && (
                  <button
                    type="button"
                    onClick={() => setUsername(boundHint)}
                    className="min-h-[36px] rounded-lg border border-[var(--color-error)]/40 bg-[var(--bg-card)] px-2.5 text-xs font-bold text-[var(--color-error)]"
                  >
                    Điền đúng tên đã khóa: {boundHint}
                  </button>
                )}
              </div>
            )}

            <Button type="submit" fullWidth disabled={submitting || username.trim().length < 3}>
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <span>{submitting ? 'Đang xác thực...' : 'Xác nhận & Khóa với thiết bị này'}</span>
            </Button>
          </form>

          <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <Smartphone className="h-4 w-4 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
              <span>Mã thiết bị này</span>
            </span>
            <code className="rounded-lg bg-[var(--bg-subtle)] px-2 py-0.5 font-mono font-bold text-[var(--text-primary)]">
              {formatShortDeviceId(deviceId)}
            </code>
          </div>
        </Card>
      </div>
    </div>
  );
}
