export type BugReasonCode = 'loi-dap-an' | 'loi-de' | 'loi-latex' | 'loi-hinh' | 'khac';

export interface BugReportPayload {
  questionId: string;
  questionVersion: number;
  appVersion?: string;
  viewportWidth: number;
  reason: BugReasonCode;
  userAnswer: string;
  note: string;
}

export function formatBugReportForZalo(payload: BugReportPayload): string {
  const appVer = payload.appVersion ?? '0.1.0';
  return [
    `[BÁO LỖI VL11] ID: ${payload.questionId} | v${payload.questionVersion} | App: ${appVer} | Màn hình: ${payload.viewportWidth}px`,
    `Lý do: ${payload.reason}`,
    `Bài làm của em: ${payload.userAnswer || '(chưa nhập)'}`,
    `Ghi chú: ${payload.note || '(không có)'}`,
  ].join('\n');
}

export function buildBugReportFormUrl(baseUrl: string, payload: BugReportPayload): string {
  const url = new URL(baseUrl);
  url.searchParams.set('questionId', payload.questionId);
  url.searchParams.set('version', String(payload.questionVersion));
  url.searchParams.set('reason', payload.reason);
  url.searchParams.set('note', payload.note);
  return url.toString();
}
