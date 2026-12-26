import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, Download, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Lỗi không xác định' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, info);
  }

  handleEmergencyExport = () => {
    const dump: Record<string, string | null> = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) dump[key] = localStorage.getItem(key);
      }
    } catch {
      // ignore
    }
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), localStorage: dump }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vatli11-emergency-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center p-6 text-center">
        <div className="w-full rounded-2xl border border-[var(--color-error)] bg-[var(--bg-card)] p-6 space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-error-soft)] text-[var(--color-error)]">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">
            Ứng dụng vừa gặp trục trặc
          </h1>
          <p className="text-base text-[var(--text-secondary)]">
            Tiến độ của em vẫn nằm trên máy. Hãy thử tải lại trang hoặc xuất bản sao lưu khẩn cấp.
          </p>
          <p className="rounded-lg bg-[var(--bg-subtle)] p-2 text-sm text-[var(--text-secondary)] break-words">
            {this.state.message}
          </p>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-ch1)] px-4 text-base font-semibold text-[var(--accent-ch1-ink)]"
            >
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
              <span>Tải lại trang</span>
            </button>
            <button
              type="button"
              onClick={this.handleEmergencyExport}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 text-base font-semibold text-[var(--text-primary)]"
            >
              <Download className="h-5 w-5" aria-hidden="true" />
              <span>Xuất sao lưu khẩn cấp</span>
            </button>
          </div>
        </div>
      </main>
    );
  }
}
