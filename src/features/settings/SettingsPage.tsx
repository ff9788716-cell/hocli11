import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  CalendarCheck,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CloudDownload,
  CloudUpload,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileUp,
  KeyRound,
  Lock,
  Monitor,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import type { TfScoringMode } from '@/content/schemas';
import { FONT_SCALE_OPTIONS, stepFontScaleValue, type FontScale, type ThemeMode } from '@/hooks/useTheme';
import { useActiveSubject } from '@/hooks/useActiveSubject';
import { formatShortDeviceId, getStoredAccountSync } from '@/lib/account';
import { exportBackup, importBackup, type RestoreMode } from '@/lib/backup';
import {
  clearSyncMeta,
  deleteCloudBackup,
  generateSyncCode,
  getSyncMeta,
  isValidSyncCodeFormat,
  normalizeSyncCode,
  pullBackupFromCloud,
  pushBackupToCloud,
  saveSyncCode,
} from '@/lib/cloud-sync';
import { db, getTfScoringMode, setSetting } from '@/lib/db';
import { getConsent7d, revokeConsent7d, saveConsent7d, type Consent7dState } from '@/lib/privacy-consent';
import { getOnlyReviewedMode, setOnlyReviewedMode } from '@/lib/review-store';

interface SettingsPageProps {
  theme: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  onChangeTheme: (mode: ThemeMode) => void;
  fontScale: FontScale;
  onChangeFontScale: (scale: FontScale) => void;
}

const THEME_OPTIONS: { value: ThemeMode; label: string; Icon: typeof Sun }[] = [
  { value: 'system', label: 'Theo máy', Icon: Monitor },
  { value: 'light', label: 'Sáng', Icon: Sun },
  { value: 'dark', label: 'Tối', Icon: Moon },
];

export function SettingsPage({
  theme,
  resolvedTheme,
  onChangeTheme,
  fontScale,
  onChangeFontScale,
}: SettingsPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [tfScoring, setTfScoring] = useState<TfScoringMode>('bac_thang');
  const [onlyReviewed, setOnlyReviewed] = useState(false);
  const [restoreMode, setRestoreMode] = useState<RestoreMode>('merge');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Stage 7d: 0-PII Cloud Sync & Privacy Consent
  const [consent, setConsent] = useState<Consent7dState | null>(null);
  const [syncConsentChecked, setSyncConsentChecked] = useState(false);
  const [guardianChecked, setGuardianChecked] = useState(false);
  const [syncCode, setSyncCode] = useState('');
  const [showSyncCode, setShowSyncCode] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncBusy, setSyncBusy] = useState(false);

  useEffect(() => {
    void getTfScoringMode(db).then(setTfScoring);
    void getOnlyReviewedMode(db).then(setOnlyReviewed);
    void getConsent7d(db).then((c) => {
      setConsent(c);
      setSyncConsentChecked(c.syncConsent);
      setGuardianChecked(c.guardianConfirmed);
    });
    void getSyncMeta(db).then((meta) => {
      if (meta.code) setSyncCode(meta.code);
      setLastSyncedAt(meta.lastSyncedAt);
    });
  }, []);

  const syncEnabled = Boolean(consent?.syncConsent && consent?.guardianConfirmed);

  const handleEnableSync = async () => {
    if (!syncConsentChecked || !guardianChecked) return;
    const saved = await saveConsent7d({ syncConsent: true, guardianConfirmed: true }, db);
    setConsent(saved);
    if (!syncCode) {
      const fresh = generateSyncCode();
      await saveSyncCode(fresh, db);
      setSyncCode(fresh);
      setShowSyncCode(true);
    }
    setStatusMsg('Đã bật Đồng bộ ẩn danh (0 PII). Hãy lưu lại Mã đồng bộ để dùng trên thiết bị khác.');
    setErrorMsg(null);
  };

  const handleGenerateCode = async () => {
    const fresh = generateSyncCode();
    await saveSyncCode(fresh, db);
    setSyncCode(fresh);
    setShowSyncCode(true);
    setStatusMsg('Đã tạo Mã đồng bộ mới (0 PII). Nhớ sao chép cất giữ cẩn thận!');
    setErrorMsg(null);
  };

  const handleCopyCode = async () => {
    if (!syncCode) return;
    try {
      await navigator.clipboard.writeText(normalizeSyncCode(syncCode));
      setStatusMsg('Đã sao chép Mã đồng bộ vào bộ nhớ tạm.');
      setErrorMsg(null);
    } catch {
      setErrorMsg('Không sao chép tự động được — em hãy bôi đen và chép mã thủ công.');
    }
  };

  const handlePushCloud = async () => {
    setSyncBusy(true);
    setStatusMsg(null);
    setErrorMsg(null);
    const res = await pushBackupToCloud(syncCode, db);
    setSyncBusy(false);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setSyncCode(normalizeSyncCode(syncCode));
    if (res.updatedAt) setLastSyncedAt(res.updatedAt);
    setStatusMsg(res.message);
  };

  const handlePullCloud = async () => {
    if (restoreMode === 'overwrite') {
      const ok = window.confirm('Chế độ GHI ĐÈ sẽ thay toàn bộ tiến độ trên máy này bằng bản trên đám mây. Tiếp tục?');
      if (!ok) return;
    }
    setSyncBusy(true);
    setStatusMsg(null);
    setErrorMsg(null);
    const res = await pullBackupFromCloud(syncCode, restoreMode, db);
    setSyncBusy(false);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setSyncCode(normalizeSyncCode(syncCode));
    if (res.updatedAt) setLastSyncedAt(res.updatedAt);
    setStatusMsg(res.message);
  };

  const handleDeleteCloud = async () => {
    const ok = window.confirm('Xóa bản sao lưu trên đám mây cho Mã đồng bộ này? (Tiến độ trên máy vẫn giữ nguyên)');
    if (!ok) return;
    setSyncBusy(true);
    setStatusMsg(null);
    setErrorMsg(null);
    const res = await deleteCloudBackup(syncCode, db);
    setSyncBusy(false);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setLastSyncedAt(null);
    setStatusMsg(res.message);
  };

  const handleRevoke7d = async () => {
    const ok = window.confirm('Tắt Đồng bộ đám mây & Gia sư AI và xóa Mã đồng bộ khỏi thiết bị này?');
    if (!ok) return;
    const next = await revokeConsent7d(db);
    await clearSyncMeta(db);
    setConsent(next);
    setSyncConsentChecked(false);
    setGuardianChecked(false);
    setSyncCode('');
    setLastSyncedAt(null);
    setStatusMsg('Đã rút lại đồng ý Mục 7d và xóa mã đồng bộ cục bộ.');
    setErrorMsg(null);
  };

  const handleToggleOnlyReviewed = async (enabled: boolean) => {
    setOnlyReviewed(enabled);
    await setOnlyReviewedMode(db, enabled);
    setStatusMsg(
      enabled
        ? 'Đã bật chế độ phát hành: chỉ hiện câu hỏi đã được duyệt (reviewed: true).'
        : 'Đã tắt chế độ phát hành: hiển thị tất cả câu (kèm nhãn "Chưa duyệt").',
    );
    setErrorMsg(null);
  };

  const handleChangeTfScoring = async (mode: TfScoringMode) => {
    setTfScoring(mode);
    await setSetting(db, 'tfScoring', mode);
    setStatusMsg(`Đã lưu kiểu chấm Đúng/Sai: ${mode === 'bac_thang' ? 'Bậc thang (0,1 / 0,25 / 0,5 / 1,0)' : 'Chấm đều (0,25đ/ý)'}.`);
    setErrorMsg(null);
  };

  const handleForceRefreshApp = async () => {
    setStatusMsg('Đang làm mới cache và kiểm tra bản mới nhất...');
    setErrorMsg(null);
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      window.location.reload();
    } catch {
      setErrorMsg('Không thể làm mới cache tự động. Hãy tải lại trang bằng Ctrl+Shift+R.');
    }
  };

  const handleExport = async () => {
    const backup = await exportBackup(db);
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vatli11-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Đã xuất file sao lưu tiến độ JSON!');
    setErrorMsg(null);
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    if (restoreMode === 'overwrite') {
      const ok = window.confirm('Chế độ GHI ĐÈ sẽ xóa toàn bộ tiến độ hiện tại trên máy này. Em chắc chắn muốn tiếp tục?');
      if (!ok) return;
    }
    const text = await file.text();
    const res = await importBackup(db, text, restoreMode);
    if (!res.ok) {
      setErrorMsg(res.error);
      setStatusMsg(null);
      return;
    }
    setStatusMsg(`Khôi phục thành công (${res.counts.attempts} lượt làm, ${res.counts.notes} ghi chú, ${res.counts.bookmarks} đánh dấu).`);
    setErrorMsg(null);
  };

  const account = getStoredAccountSync();
  const activeSubject = useActiveSubject();
  const isPhysics = activeSubject.id === 'vatli11';
  const isEnglish = activeSubject.id === 'anh11';
  const isChemistry = activeSubject.id === 'hoa11';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Tôi &amp; Cài đặt</h1>
        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
          Chế độ hiện tại: <strong>{resolvedTheme === 'dark' ? 'Tối' : 'Sáng'}</strong>
        </p>
      </div>

      {account && (
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]"
              aria-hidden="true"
            >
              <Lock className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-base font-bold text-[var(--text-primary)]">
                {account.username}
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                Khóa cố định thiết bị · Mã {formatShortDeviceId(account.deviceId)}
              </div>
            </div>
          </div>
          <span className="rounded-lg bg-[var(--color-success-soft)] px-2.5 py-1 text-xs font-bold text-[var(--color-success)]">
            1 thiết bị · 1 tài khoản
          </span>
        </Card>
      )}

      {statusMsg && (
        <div role="status" className="rounded-xl border border-[var(--color-success)] bg-[var(--color-success-soft)] p-3 text-sm font-semibold text-[var(--color-success)]">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="rounded-xl border border-[var(--color-error)] bg-[var(--color-error-soft)] p-3 text-sm font-semibold text-[var(--color-error)]">
          {errorMsg}
        </div>
      )}

      {/* Section 1: Study Utilities */}
      <section aria-label="Tiện ích học tập" className="space-y-2.5">
        <h2 className="text-sm font-bold uppercase tracking-wide text-[var(--text-secondary)]">
          Tiện ích học tập
        </h2>
        <Card className="divide-y divide-[var(--border-subtle)] p-0 sm:p-0">
          <Link
            to="/gia-su"
            className="flex min-h-[56px] items-center justify-between gap-3 px-4 py-3 text-base font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            <span className="inline-flex items-center gap-3">
              <Bot className="h-5 w-5 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
              <span>{isPhysics ? 'Gia sư AI Vật lí 11' : 'Gia sư AI (Vật lí 11)'}</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
          </Link>
          <Link
            to="/cap-toc-7-ngay"
            className="flex min-h-[56px] items-center justify-between gap-3 px-4 py-3 text-base font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            <span className="inline-flex items-center gap-3">
              <CalendarCheck className="h-5 w-5 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
              <span>{isPhysics ? 'Cấp tốc 7 ngày' : 'Cấp tốc 7 ngày (Vật lí 11)'}</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
          </Link>
          <Link
            to="/de-cuong"
            className="flex min-h-[56px] items-center justify-between gap-3 px-4 py-3 text-base font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            <span className="inline-flex items-center gap-3">
              <FileUp className="h-5 w-5 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
              <span>Đề cương của tôi (Dán ảnh / JSON)</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
          </Link>
        </Card>
      </section>

      {/* Section 2: Display & Scoring */}
      <section aria-label="Hiển thị và chấm điểm" className="space-y-2.5">
        <h2 className="text-sm font-bold uppercase tracking-wide text-[var(--text-secondary)]">
          Hiển thị &amp; Chấm điểm
        </h2>
        <Card className="space-y-6">
          <div className="space-y-3">
            <h3 className="text-base font-bold text-[var(--text-primary)]">Giao diện (WCAG 2.2 AA)</h3>
            <div
              className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1"
              role="group"
              aria-label="Chọn chế độ màu"
            >
              {THEME_OPTIONS.map(({ value, label, Icon }) => {
                const active = theme === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onChangeTheme(value)}
                    aria-pressed={active}
                    className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-[var(--border-subtle)]" />

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Type className="h-5 w-5 text-[var(--accent-ch1)]" aria-hidden="true" />
                <h3 className="text-base font-bold text-[var(--text-primary)]">Cỡ chữ hiển thị (7 mức)</h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangeFontScale(stepFontScaleValue(fontScale, -1))}
                  disabled={fontScale === FONT_SCALE_OPTIONS[0].value}
                  aria-label="Giảm cỡ chữ"
                  className="min-h-[44px] min-w-[48px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-sm font-bold text-[var(--text-primary)] disabled:opacity-40"
                >
                  A−
                </button>
                <button
                  type="button"
                  onClick={() => onChangeFontScale(stepFontScaleValue(fontScale, 1))}
                  disabled={fontScale === FONT_SCALE_OPTIONS[FONT_SCALE_OPTIONS.length - 1].value}
                  aria-label="Tăng cỡ chữ"
                  className="min-h-[44px] min-w-[48px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-sm font-bold text-[var(--text-primary)] disabled:opacity-40"
                >
                  A+
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Chọn cỡ chữ">
              {FONT_SCALE_OPTIONS.map(({ value, px, label }) => {
                const active = fontScale === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onChangeFontScale(value)}
                    aria-pressed={active}
                    className={`min-h-[48px] rounded-xl border px-2 py-1.5 text-center font-semibold transition-colors ${
                      active
                        ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="text-sm font-bold">{px}px</div>
                    <div className="text-xs opacity-90">{label}</div>
                  </button>
                );
              })}
            </div>
            <div className="rounded-xl bg-[var(--bg-subtle)]/70 p-3 text-sm text-[var(--text-primary)]">
              <strong>Xem trước:</strong>{' '}
              {isEnglish
                ? 'Practice makes progress — Learning English every day helps build confidence.'
                : isChemistry
                  ? '2SO₂ + O₂ ⇌ 2SO₃ (xt V₂O₅, 450°C).'
                  : 'Bước sóng λ = v/f.'}{' '}
              Đổi nhanh bằng nút <strong>Aa</strong> ở thanh trên cùng.
            </div>
          </div>

          {isPhysics && (
            <>
              <hr className="border-[var(--border-subtle)]" />

              <div className="space-y-3">
            <h3 className="text-base font-bold text-[var(--text-primary)]">Cách chấm câu Đúng / Sai</h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => void handleChangeTfScoring('bac_thang')}
                aria-pressed={tfScoring === 'bac_thang'}
                className={`min-h-[56px] rounded-xl border p-3 text-left transition-colors ${
                  tfScoring === 'bac_thang'
                    ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                <div className="text-sm font-bold">Bậc thang (mặc định)</div>
                <div className="text-xs text-[var(--text-secondary)]">0,1 / 0,25 / 0,5 / 1,0 điểm</div>
              </button>
              <button
                type="button"
                onClick={() => void handleChangeTfScoring('deu')}
                aria-pressed={tfScoring === 'deu'}
                className={`min-h-[56px] rounded-xl border p-3 text-left transition-colors ${
                  tfScoring === 'deu'
                    ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                <div className="text-sm font-bold">Chấm đều (tùy chọn)</div>
                <div className="text-xs text-[var(--text-secondary)]">0,25 điểm mỗi ý đúng</div>
              </button>
            </div>
          </div>
            </>
          )}
        </Card>
      </section>

      {/* Section 3: Collapsible Advanced Settings */}
      <section aria-label="Dữ liệu, đồng bộ và nâng cao" className="space-y-2.5">
        <Card className="p-0 sm:p-0">
          <button
            type="button"
            onClick={() => setAdvancedOpen((v) => !v)}
            aria-expanded={advancedOpen}
            className="flex min-h-[64px] w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-[var(--bg-subtle)]"
          >
            <div className="min-w-0">
              <div className="text-base font-bold text-[var(--text-primary)]">
                Dữ liệu, Đồng bộ &amp; Nâng cao
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                Sao lưu JSON, đồng bộ đám mây 0-PII, cập nhật PWA, quản trị
              </div>
            </div>
            {advancedOpen ? (
              <ChevronUp className="h-5 w-5 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-5 w-5 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
            )}
          </button>

          {advancedOpen && (
            <div className="space-y-6 border-t border-[var(--border-subtle)] p-5 sm:p-6">
              {/* 3a. Backup & Restore */}
              <div className="space-y-3">
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  Sao lưu &amp; khôi phục tiến độ (IndexedDB)
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Xuất file JSON để không mất tiến độ khi đổi điện thoại hoặc xóa bộ nhớ trình duyệt.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => void handleExport()}>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Xuất sao lưu JSON</span>
                  </Button>
                  <label className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-sm font-semibold">
                    <span>Khi nhập:</span>
                    <select
                      value={restoreMode}
                      onChange={(e) => setRestoreMode(e.target.value as RestoreMode)}
                      className="min-h-[44px] bg-transparent text-sm font-semibold text-[var(--text-primary)]"
                    >
                      <option value="merge">Gộp dữ liệu</option>
                      <option value="overwrite">Ghi đè toàn bộ</option>
                    </select>
                  </label>
                  <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>Nhập sao lưu</span>
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={(e) => {
                      void handleImportFile(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                </div>
              </div>

              <hr className="border-[var(--border-subtle)]" />

              {/* 3b. Cloud Sync 0-PII */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-5 w-5 text-[var(--accent-ch1)]" aria-hidden="true" />
                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    Đồng bộ đa thiết bị (Ẩn danh · 0 PII)
                  </h3>
                </div>
                <p className="text-sm text-[var(--text-secondary)]">
                  Đồng bộ tiến độ giữa điện thoại và máy tính bằng <strong>Mã đồng bộ ngẫu nhiên</strong> — không cần email, số điện thoại hay họ tên (tuân thủ nguyên tắc tối thiểu hóa dữ liệu Luật 91/2025/QH15 &amp; NĐ 356/2025/NĐ-CP).
                </p>

                {!syncEnabled ? (
                  <div className="space-y-3">
                    <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
                      <input
                        type="checkbox"
                        checked={syncConsentChecked}
                        onChange={(e) => setSyncConsentChecked(e.target.checked)}
                        className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent-ch1)]"
                      />
                      <span className="text-sm text-[var(--text-primary)]">
                        Em đồng ý lưu bản sao tiến độ học (dạng ẩn danh theo mã băm SHA-256) trên đám mây Cloudflare KV và có thể xóa bất kỳ lúc nào.
                      </span>
                    </label>
                    <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
                      <input
                        type="checkbox"
                        checked={guardianChecked}
                        onChange={(e) => setGuardianChecked(e.target.checked)}
                        className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent-ch1)]"
                      />
                      <span className="text-sm text-[var(--text-primary)]">
                        Xác nhận đã có sự đồng ý của phụ huynh/người giám hộ (nếu học sinh dưới 16 tuổi).
                      </span>
                    </label>
                    <Button onClick={() => void handleEnableSync()} disabled={!syncConsentChecked || !guardianChecked}>
                      <KeyRound className="h-4 w-4" aria-hidden="true" />
                      <span>Bật đồng bộ ẩn danh</span>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <label htmlFor="sync-code-input" className="block text-sm font-semibold text-[var(--text-secondary)]">
                        Mã đồng bộ bí mật (nhập mã này trên máy khác để đồng bộ)
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          id="sync-code-input"
                          type={showSyncCode ? 'text' : 'password'}
                          value={syncCode}
                          onChange={(e) => setSyncCode(e.target.value.toUpperCase())}
                          placeholder="VL11-XXXX-XXXX-XXXX"
                          className="min-h-[44px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3 font-mono text-base font-bold text-[var(--text-primary)]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSyncCode((v) => !v)}
                          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                          aria-label={showSyncCode ? 'Ẩn mã đồng bộ' : 'Hiện mã đồng bộ'}
                        >
                          {showSyncCode ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleCopyCode()}
                          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                          aria-label="Sao chép mã đồng bộ"
                        >
                          <Copy className="h-5 w-5" />
                        </button>
                      </div>
                      {lastSyncedAt && (
                        <p className="text-xs text-[var(--text-secondary)]">
                          Đồng bộ gần nhất: {new Date(lastSyncedAt).toLocaleString('vi-VN')}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button onClick={() => void handlePushCloud()} disabled={syncBusy || !isValidSyncCodeFormat(syncCode)}>
                        <CloudUpload className="h-4 w-4" aria-hidden="true" />
                        <span>Đẩy lên đám mây</span>
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => void handlePullCloud()}
                        disabled={syncBusy || !isValidSyncCodeFormat(syncCode)}
                      >
                        <CloudDownload className="h-4 w-4" aria-hidden="true" />
                        <span>Tải về ({restoreMode === 'merge' ? 'Gộp' : 'Ghi đè'})</span>
                      </Button>
                      <Button variant="secondary" onClick={() => void handleGenerateCode()} disabled={syncBusy}>
                        <span>Tạo mã mới</span>
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => void handleDeleteCloud()}
                        disabled={syncBusy || !isValidSyncCodeFormat(syncCode)}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>Xóa bản đám mây</span>
                      </Button>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleRevoke7d()}
                      className="min-h-[44px] text-sm font-semibold text-[var(--color-error)] underline"
                    >
                      Rút lại đồng ý Mục 7d &amp; tắt đồng bộ
                    </button>
                  </div>
                )}
              </div>

              <hr className="border-[var(--border-subtle)]" />

              {/* 3c. PWA Cache Refresh */}
              <div className="space-y-3">
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  Cập nhật phiên bản mới (PWA)
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Nếu điện thoại vẫn hiển thị bản cũ do bộ nhớ đệm ngoại tuyến, bấm nút dưới để tải bản mới nhất (<strong>giữ nguyên 100%</strong> tiến độ trong IndexedDB).
                </p>
                <Button variant="secondary" onClick={() => void handleForceRefreshApp()}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Cập nhật bản mới nhất (Làm mới cache)</span>
                </Button>
              </div>

              <hr className="border-[var(--border-subtle)]" />

              {/* 3d. Teacher / Admin tools */}
              <div className="space-y-3">
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  Dành cho giáo viên / quản trị
                </h3>
                <label className="flex min-h-[52px] cursor-pointer items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
                  <input
                    type="checkbox"
                    checked={onlyReviewed}
                    onChange={(e) => void handleToggleOnlyReviewed(e.target.checked)}
                    className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent-ch1)]"
                  />
                  <span className="text-sm text-[var(--text-primary)]">
                    <strong className="block">Chỉ hiện câu đã duyệt (reviewed: true)</strong>
                    Dùng khi phát hành chính thức cho học sinh; tắt khi đang thử nghiệm/duyệt nội dung.
                  </span>
                </label>
                <Link
                  to="/quan-tri"
                  className="flex min-h-[48px] items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ch1)]"
                >
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-[var(--accent-ch1)]" aria-hidden="true" />
                    <span>Quản trị soạn &amp; duyệt câu hỏi</span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}
        </Card>
      </section>
    </div>
  );
}
