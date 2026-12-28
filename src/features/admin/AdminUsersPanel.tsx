import { useMemo, useState, type FormEvent } from 'react';
import { Ban, CheckCircle2, KeyRound, LogOut, RefreshCw, Search, Trash2, Users } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { formatShortDeviceId } from '@/lib/account';

interface AdminUserRow {
  username: string;
  usernameKey: string;
  deviceId: string;
  createdAt: string;
  lastSeenAt: string;
  banned?: boolean;
}

function formatDateTimeVi(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AdminUsersPanel() {
  const [secretInput, setSecretInput] = useState('');
  const [activeSecret, setActiveSecret] = useState<string | null>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const fetchUsers = async (secret: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/account?admin=1', {
        headers: { 'x-admin-secret': secret },
      });
      const ct = res.headers.get('content-type') ?? '';
      if (!ct.includes('application/json')) {
        setError('API quản trị chỉ hoạt động trên máy chủ Cloudflare Pages (không có trên vite preview cục bộ).');
        setLoading(false);
        return false;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        users?: AdminUserRow[];
        message?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.message ?? 'Không thể tải danh sách người dùng.');
        setLoading(false);
        return false;
      }
      setUsers(data.users ?? []);
      setActiveSecret(secret);
      setLoading(false);
      return true;
    } catch {
      setError('Lỗi kết nối mạng tới máy chủ quản trị.');
      setLoading(false);
      return false;
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!secretInput.trim() || loading) return;
    setStatusMsg(null);
    const ok = await fetchUsers(secretInput.trim());
    if (ok) setSecretInput('');
  };

  const handleToggleBan = async (u: AdminUserRow) => {
    if (!activeSecret || busyKey) return;
    setBusyKey(u.usernameKey);
    setError(null);
    setStatusMsg(null);
    const action = u.banned ? 'unban' : 'ban';
    try {
      const res = await fetch('/api/account', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-secret': activeSecret,
        },
        body: JSON.stringify({ action, usernameKey: u.usernameKey }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setError(data.message ?? 'Không cập nhật được trạng thái tài khoản.');
      } else {
        setUsers((prev) =>
          prev.map((row) =>
            row.usernameKey === u.usernameKey ? { ...row, banned: action === 'ban' } : row,
          ),
        );
        setStatusMsg(
          action === 'ban'
            ? `Đã khóa tài khoản "${u.username}".`
            : `Đã mở khóa tài khoản "${u.username}".`,
        );
      }
    } catch {
      setError('Lỗi kết nối mạng.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleUnbind = async (u: AdminUserRow) => {
    if (!activeSecret || busyKey) return;
    const confirmed = window.confirm(
      `Gỡ khóa thiết bị cho "${u.username}"? Sau khi gỡ, học sinh có thể đăng ký lại trên thiết bị mới.`,
    );
    if (!confirmed) return;
    setBusyKey(u.usernameKey);
    setError(null);
    setStatusMsg(null);
    try {
      const res = await fetch(
        `/api/account?usernameKey=${encodeURIComponent(u.usernameKey)}`,
        {
          method: 'DELETE',
          headers: { 'x-admin-secret': activeSecret },
        },
      );
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setError(data.message ?? 'Không gỡ khóa được tài khoản.');
      } else {
        setUsers((prev) => prev.filter((row) => row.usernameKey !== u.usernameKey));
        setStatusMsg(`Đã gỡ khóa thiết bị cho "${u.username}".`);
      }
    } catch {
      setError('Lỗi kết nối mạng.');
    } finally {
      setBusyKey(null);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        formatShortDeviceId(u.deviceId).toLowerCase().includes(q),
    );
  }, [users, query]);

  const bannedCount = users.filter((u) => u.banned).length;

  if (!activeSecret) {
    return (
      <Card className="space-y-4">
        <div className="flex items-start gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]"
            aria-hidden="true"
          >
            <KeyRound className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Quản lí tài khoản người dùng
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Nhập mật khẩu quản trị (biến <code>ADMIN_SECRET</code> trên Cloudflare Pages) để xem danh sách, gỡ khóa thiết bị hoặc khóa tài khoản.
            </p>
          </div>
        </div>

        <form onSubmit={(e) => void handleLogin(e)} className="space-y-3">
          <input
            type="password"
            value={secretInput}
            onChange={(e) => setSecretInput(e.target.value)}
            placeholder="Nhập mật khẩu quản trị (ADMIN_SECRET)..."
            aria-label="Mật khẩu quản trị"
            autoComplete="current-password"
            className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3.5 text-base text-[var(--text-primary)]"
          />
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[var(--color-error)] bg-[var(--color-error-soft)] p-3 text-sm font-medium text-[var(--color-error)]"
            >
              {error}
            </div>
          )}
          <Button type="submit" disabled={loading || !secretInput.trim()}>
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>{loading ? 'Đang kiểm tra...' : 'Mở danh sách người dùng'}</span>
          </Button>
        </form>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Người dùng đã đăng ký ({users.length})
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Đang hoạt động: <strong>{users.length - bannedCount}</strong> · Đang khóa:{' '}
              <strong>{bannedCount}</strong>
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void fetchUsers(activeSecret)}
              disabled={loading}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-bold text-[var(--text-primary)]"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Làm mới</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSecret(null);
                setUsers([]);
                setStatusMsg(null);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-bold text-[var(--text-secondary)]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Khóa phiên</span>
            </button>
          </div>
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm tên đăng nhập hoặc mã thiết bị..."
            aria-label="Tìm người dùng"
            className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] pl-9 pr-3 text-sm text-[var(--text-primary)]"
          />
        </div>

        {statusMsg && (
          <div
            role="status"
            className="rounded-xl border border-[var(--color-success)] bg-[var(--color-success-soft)] px-3 py-2 text-sm font-semibold text-[var(--color-success)]"
          >
            {statusMsg}
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[var(--color-error)] bg-[var(--color-error-soft)] px-3 py-2 text-sm font-semibold text-[var(--color-error)]"
          >
            {error}
          </div>
        )}
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <p className="text-sm text-[var(--text-secondary)]">
            {users.length === 0 ? 'Chưa có học sinh nào đăng ký.' : 'Không tìm thấy tài khoản khớp từ khóa.'}
          </p>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((u) => {
            const busy = busyKey === u.usernameKey;
            return (
              <Card key={u.usernameKey} className="space-y-2.5 p-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-base font-bold text-[var(--text-primary)]">
                        {u.username}
                      </span>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-xs font-bold ${
                          u.banned
                            ? 'bg-[var(--color-error-soft)] text-[var(--color-error)]'
                            : 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                        }`}
                      >
                        {u.banned ? 'Đã khóa' : 'Hoạt động'}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      Thiết bị: <code className="font-mono font-semibold">{formatShortDeviceId(u.deviceId)}</code> ·
                      Đăng ký: {formatDateTimeVi(u.createdAt)} · Gần nhất: {formatDateTimeVi(u.lastSeenAt)}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleToggleBan(u)}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold disabled:opacity-50 ${
                      u.banned
                        ? 'border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-success)]'
                        : 'border-[var(--color-warn)] bg-[var(--color-warn-soft)] text-[var(--color-warn)]'
                    }`}
                  >
                    {u.banned ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Mở khóa</span>
                      </>
                    ) : (
                      <>
                        <Ban className="h-4 w-4" aria-hidden="true" />
                        <span>Khóa tài khoản</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleUnbind(u)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--color-error)] bg-[var(--color-error-soft)] px-3 text-xs font-bold text-[var(--color-error)] disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Gỡ khóa thiết bị</span>
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
