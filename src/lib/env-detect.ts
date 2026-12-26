export type InAppBrowserKind = 'zalo' | 'messenger' | null;

export function detectInAppBrowser(userAgent: string): InAppBrowserKind {
  const ua = userAgent || '';
  if (/Zalo/i.test(ua)) return 'zalo';
  if (/FBAN|FBAV|FB_IAB|Messenger/i.test(ua)) return 'messenger';
  return null;
}

export function detectSafariIosNotStandalone(userAgent: string, isStandalone: boolean): boolean {
  if (isStandalone) return false;
  const ua = userAgent || '';
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  if (!isIos) return false;
  // Exclude in-app browsers and third-party iOS browsers (Chrome/Firefox/Edge)
  const isThirdParty = /CriOS|FxiOS|EdgiOS|Zalo|FBAN|FBAV|Messenger/i.test(ua);
  const isSafari = /Safari/i.test(ua);
  return isSafari && !isThirdParty;
}

export function computeDaysUntilExam(examDateIso: string, now: Date = new Date()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(examDateIso)) return null;
  const [y, m, d] = examDateIso.split('-').map(Number);
  // Compare calendar dates in Asia/Ho_Chi_Minh (UTC+7)
  const vnTodayStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  const [ny, nm, nd] = vnTodayStr.split('-').map(Number);
  const targetUtc = Date.UTC(y, m - 1, d);
  const todayUtc = Date.UTC(ny, nm - 1, nd);
  return Math.round((targetUtc - todayUtc) / 86_400_000);
}
