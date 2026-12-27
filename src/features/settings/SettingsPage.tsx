import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  CalendarCheck,
  CloudDownload,
  CloudUpload,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileUp,
  KeyRound,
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

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Tôi &amp; Cài đặt</h1>
        <p className="mt-1 text-base text-[var(--text-secondary)]">
          Chỉnh giao diện, cách chấm điểm, đồng bộ đa thiết bị và sao lưu tiến độ học. Đang hiển thị chế độ{' '}
          <strong>{resolvedTheme === 'dark' ? 'Tối' : 'Sáng'}</strong>.
        </p>
      </div>

      {statusMsg && (
        <div role="status" className="rounded-xl border border-[var(--color-success)] bg-[var(--color-success-soft)] p-3 text-base font-semibold text-[var(--color-success)]">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="rounded-xl border border-[var(--color-error)] bg-[var(--color-error-soft)] p-3 text-base font-semibold text-[var(--color-error)]">
          {errorMsg}
        </div>
      )}

      <Card className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--text-primary)]">Giao diện (WCAG 2.2 AA)</h2>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Chọn chế độ màu">
          {THEME_OPTIONS.map(({ value, label, Icon }) => {
            const active = theme === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => onChangeTheme(value)}
                aria-pressed={active}
                className={`flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-base font-semibold ${
                  active
                    ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                    : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Type className="h-5 w-5 text-[var(--accent-ch1)]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Cỡ chữ hiển thị (7 mức)</h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeFontScale(stepFontScaleValue(fontScale, -1))}
              disabled={fontScale === FONT_SCALE_OPTIONS[0].value}
              aria-label="Giảm cỡ chữ"
              className="min-h-[44px] min-w-[48px] rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-sm font-bold text-[var(--text-primary)] disabled:opacity-40"
            >
              A−
            </button>
            <button
              type="button"
              onClick={() => onChangeFontScale(stepFontScaleValue(fontScale, 1))}
              disabled={fontScale === FONT_SCALE_OPTIONS[FONT_SCALE_OPTIONS.length - 1].value}
              aria-label="Tăng cỡ chữ"
              className="min-h-[44px] min-w-[48px] rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-sm font-bold text-[var(--text-primary)] disabled:opacity-40"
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
                className={`min-h-[48px] rounded-xl border px-2 py-1.5 text-center font-semibold ${
                  active
                    ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                    : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                <div className="text-sm font-bold">{px}px</div>
                <div className="text-xs opacity-90">{label}</div>
              </button>
            );
          })}
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3 text-base text-[var(--text-primary)]">
          <strong>Xem trước:</strong> Bước sóng λ = v/f. Đổi nhanh bất kỳ lúc nào bằng nút <strong>Aa</strong> ở thanh trên cùng!
        </div>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--text-primary)]">Cách chấm câu Đúng / Sai</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => void handleChangeTfScoring('bac_thang')}
            aria-pressed={tfScoring === 'bac_thang'}
            className={`min-h-[56px] rounded-xl border p-3 text-left ${
              tfScoring === 'bac_thang'
                ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
            }`}
          >
            <div className="text-base font-bold">Bậc thang (mặc định)</div>
            <div className="text-sm text-[var(--text-secondary)]">0,1 / 0,25 / 0,5 / 1,0 điểm</div>
          </button>
          <button
            type="button"
            onClick={() => void handleChangeTfScoring('deu')}
            aria-pressed={tfScoring === 'deu'}
            className={`min-h-[56px] rounded-xl border p-3 text-left ${
              tfScoring === 'deu'
                ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
            }`}
          >
            <div className="text-base font-bold">Chấm đều (tùy chọn)</div>
            <div className="text-sm text-[var(--text-secondary)]">0,25 điểm mỗi ý đúng</div>
          </button>
        </div>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--text-primary)]">Sao lưu &amp; khôi phục tiến độ (IndexedDB)</h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Xuất file JSON để không bao giờ mất tiến độ khi đổi điện thoại hoặc xóa bộ nhớ trình duyệt.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void handleExport()}>
            <Download className="h-5 w-5" aria-hidden="true" />
            <span>Xuất sao lưu JSON</span>
          </Button>
          <label className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-sm font-semibold">
            <span>Khi nhập:</span>
            <select
              value={restoreMode}
              onChange={(e) => setRestoreMode(e.target.value as RestoreMode)}
              className="bg-transparent text-base font-semibold text-[var(--text-primary)]"
            >
              <option value="merge">Gộp dữ liệu</option>
              <option value="overwrite">Ghi đè toàn bộ</option>
            </select>
          </label>
          <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-5 w-5" aria-hidden="true" />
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
      </Card>

      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-[var(--accent-ch1)]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Đồng bộ đa thiết bị (Ẩn danh · 0 PII)</h2>
        </div>
        <p className="text-sm text-[var(--text-secondary)]">
          Đồng bộ tiến độ giữa điện thoại và máy tính bằng <strong>Mã đồng bộ ngẫu nhiên</strong> — không cần email, số điện thoại hay họ tên (tuân thủ nguyên tắc tối thiểu hóa dữ liệu Luật 91/2025/QH15 &amp; NĐ 356/2025/NĐ-CP).
        </p>

        {!syncEnabled ? (
          <div className="space-y-3">
            <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
              <input
                type="checkbox"
                checked={syncConsentChecked}
                onChange={(e) => setSyncConsentChecked(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent-ch1)]"
              />
              <span className="text-sm text-[var(--text-primary)]">
                Em đồng ý lưu bản sao tiến độ học (dạng ẩn danh theo mã băm SHA-256) trên đám mây Netlify Blobs và có thể xóa bất kỳ lúc nào.
              </span>
            </label>
            <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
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
              <KeyRound className="h-5 w-5" aria-hidden="true" />
              <span>Bật đồng bộ ẩn danh</span>
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="sync-code-input" className="block text-sm font-bold text-[var(--text-secondary)]">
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
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                  aria-label={showSyncCode ? 'Ẩn mã đồng bộ' : 'Hiện mã đồng bộ'}
                >
                  {showSyncCode ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyCode()}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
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
                <CloudUpload className="h-5 w-5" aria-hidden="true" />
                <span>Đẩy lên đám mây</span>
              </Button>
              <Button
                variant="secondary"
                onClick={() => void handlePullCloud()}
                disabled={syncBusy || !isValidSyncCodeFormat(syncCode)}
              >
                <CloudDownload className="h-5 w-5" aria-hidden="true" />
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
      </Card>

      <Card className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--text-primary)]">Cập nhật phiên bản mới (PWA)</h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Nếu điện thoại vẫn hiển thị giao diện cũ do bộ nhớ đệm ngoại tuyến, bấm nút dưới để tải bản mới nhất (<strong>giữ nguyên 100%</strong> tiến độ học trong IndexedDB).
        </p>
        <Button variant="secondary" onClick={() => void handleForceRefreshApp()}>
          <RefreshCw className="h-5 w-5" aria-hidden="true" />
          <span>Cập nhật bản mới nhất (Làm mới cache)</span>
        </Button>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--text-primary)]">Chế độ phát hành câu hỏi</h2>
        <label className="flex min-h-[52px] cursor-pointer items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
          <input
            type="checkbox"
            checked={onlyReviewed}
            onChange={(e) => void handleToggleOnlyReviewed(e.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-success)]"
          />
          <span className="text-sm text-[var(--text-primary)]">
            <strong className="block text-base">Chỉ hiện câu đã duyệt (reviewed: true)</strong>
            Dùng khi phát hành chính thức cho học sinh; tắt đi khi đang thử nghiệm/duyệt nội dung.
          </span>
        </label>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--text-primary)]">Tiện ích &amp; Nâng cấp (GĐ 7)</h2>
        <div className="space-y-2">
          <Link
            to="/gia-su"
            className="flex min-h-[48px] items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 text-base font-semibold text-[var(--text-primary)] hover:opacity-90"
          >
            <span className="inline-flex items-center gap-2">
              <Bot className="h-5 w-5 text-[var(--accent-ch1)]" aria-hidden="true" />
              <span>Gia sư AI Vật lí 11 (giới hạn lượt/ngày)</span>
            </span>
            <span className="text-sm font-semibold text-[var(--accent-ch1)]">Mở</span>
          </Link>
          <Link
            to="/cap-toc-7-ngay"
            className="flex min-h-[48px] items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 text-base font-semibold text-[var(--text-primary)] hover:opacity-90"
          >
            <span className="inline-flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-[var(--accent-ch1)]" aria-hidden="true" />
              <span>Cấp tốc 7 ngày (Tự lập lịch)</span>
            </span>
            <span className="text-sm font-semibold text-[var(--accent-ch1)]">Mở</span>
          </Link>
          <Link
            to="/quan-tri"
            className="flex min-h-[48px] items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 text-base font-semibold text-[var(--text-primary)] hover:opacity-90"
          >
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[var(--color-success)]" aria-hidden="true" />
              <span>Quản trị soạn &amp; duyệt câu hỏi</span>
            </span>
            <span className="text-sm font-semibold text-[var(--color-success)]">Mở</span>
          </Link>
          <Link
            to="/de-cuong"
            className="flex min-h-[48px] items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 text-base font-semibold text-[var(--text-primary)] hover:opacity-90"
          >
            <span className="inline-flex items-center gap-2">
              <FileUp className="h-5 w-5 text-[var(--accent-ch2)]" aria-hidden="true" />
              <span>Đề cương của tôi (Nhập JSON)</span>
            </span>
            <span className="text-sm font-semibold text-[var(--accent-ch2)]">Mở</span>
          </Link>
        </div>
      </Card>
    </div>
  );
}
