import { describe, expect, it } from 'vitest';
import {
  computeDaysUntilExam,
  detectInAppBrowser,
  detectSafariIosNotStandalone,
} from '@/lib/env-detect';
import { resolveTheme } from '@/hooks/useTheme';

describe('Stage 1 environment & theme helpers', () => {
  it('detects Zalo and Messenger in-app browsers', () => {
    expect(detectInAppBrowser('Mozilla/5.0 Zalo/24.1')).toBe('zalo');
    expect(detectInAppBrowser('Mozilla/5.0 FBAN/FBIOS;FBAV/450.0')).toBe('messenger');
    expect(detectInAppBrowser('Mozilla/5.0 Messenger/450')).toBe('messenger');
    expect(detectInAppBrowser('Mozilla/5.0 Chrome/130.0')).toBeNull();
  });

  it('detects Safari iOS when not installed as standalone PWA', () => {
    const safariUa =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1';
    const chromeIosUa =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 CriOS/130.0 Mobile/15E148 Safari/604.1';

    expect(detectSafariIosNotStandalone(safariUa, false)).toBe(true);
    expect(detectSafariIosNotStandalone(safariUa, true)).toBe(false);
    expect(detectSafariIosNotStandalone(chromeIosUa, false)).toBe(false);
  });

  it('resolves theme modes correctly', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
  });

  it('computes days until exam in Asia/Ho_Chi_Minh timezone', () => {
    // 2026-12-26T18:00:00Z is already 2026-12-27 01:00 in UTC+7
    const now = new Date('2026-12-26T18:00:00Z');
    expect(computeDaysUntilExam('2026-12-27', now)).toBe(0);
    expect(computeDaysUntilExam('2026-12-30', now)).toBe(3);
    expect(computeDaysUntilExam('2026-12-26', now)).toBe(-1);
    expect(computeDaysUntilExam('bad-date', now)).toBeNull();
  });
});
