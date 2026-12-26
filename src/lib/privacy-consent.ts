import { db, getSetting, setSetting, type VatLi11DB } from './db';

export interface Consent7dState {
  syncConsent: boolean;
  aiTutorConsent: boolean;
  guardianConfirmed: boolean;
  updatedAt: string | null;
}

const CONSENT_KEY = 'consent7d';

export const DEFAULT_CONSENT_7D: Consent7dState = {
  syncConsent: false,
  aiTutorConsent: false,
  guardianConfirmed: false,
  updatedAt: null,
};

export async function getConsent7d(database: VatLi11DB = db): Promise<Consent7dState> {
  const raw = await getSetting(database, CONSENT_KEY);
  if (!raw) return { ...DEFAULT_CONSENT_7D };
  try {
    const parsed = JSON.parse(raw) as Partial<Consent7dState>;
    return {
      syncConsent: Boolean(parsed.syncConsent),
      aiTutorConsent: Boolean(parsed.aiTutorConsent),
      guardianConfirmed: Boolean(parsed.guardianConfirmed),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return { ...DEFAULT_CONSENT_7D };
  }
}

export async function saveConsent7d(
  patch: Partial<Omit<Consent7dState, 'updatedAt'>>,
  database: VatLi11DB = db,
): Promise<Consent7dState> {
  const cur = await getConsent7d(database);
  const next: Consent7dState = {
    syncConsent: patch.syncConsent ?? cur.syncConsent,
    aiTutorConsent: patch.aiTutorConsent ?? cur.aiTutorConsent,
    guardianConfirmed: patch.guardianConfirmed ?? cur.guardianConfirmed,
    updatedAt: new Date().toISOString(),
  };
  await setSetting(database, CONSENT_KEY, JSON.stringify(next));
  return next;
}

export async function revokeConsent7d(database: VatLi11DB = db): Promise<Consent7dState> {
  const next: Consent7dState = { ...DEFAULT_CONSENT_7D, updatedAt: new Date().toISOString() };
  await setSetting(database, CONSENT_KEY, JSON.stringify(next));
  return next;
}

/**
 * Heuristic check to remind students NOT to type phone numbers, emails, or ID numbers
 * into the AI Tutor chat (data minimization under Law 91/2025/QH15).
 */
export function detectPotentialPii(text: string): string | null {
  if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text)) {
    return 'Phát hiện chuỗi giống địa chỉ email. Hãy xóa thông tin cá nhân trước khi gửi Gia sư AI.';
  }
  const compactDigits = text.replace(/(?<=\d)[\s.-]+(?=\d)/g, '');
  if (/(?<!\d)0\d{11}(?!\d)/.test(compactDigits)) {
    return 'Phát hiện dãy 12 chữ số giống số CCCD. Không nhập giấy tờ tùy thân vào khung chat.';
  }
  if (/(?<!\d)(?:\+?84|0)(?:3|5|7|8|9)\d{8}(?!\d)/.test(compactDigits)) {
    return 'Phát hiện chuỗi giống số điện thoại. Hãy xóa số điện thoại trước khi gửi Gia sư AI.';
  }
  return null;
}
