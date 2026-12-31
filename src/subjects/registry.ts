export type SubjectId = 'vatli11' | 'anh11' | 'hoa11';

export interface SubjectConfig {
  id: SubjectId;
  name: string;
  shortName: string;
  glyph: string;
  bookLabel: string;
  homePath: string;
  hasFormulaTools: boolean;
}

export const SUBJECTS: SubjectConfig[] = [
  {
    id: 'vatli11',
    name: 'Vật Lí 11',
    shortName: 'Vật Lí 11',
    glyph: 'λ',
    bookLabel: 'SGK Kết nối tri thức',
    homePath: '/',
    hasFormulaTools: true,
  },
  {
    id: 'anh11',
    name: 'Tiếng Anh 11',
    shortName: 'Tiếng Anh 11',
    glyph: 'EN',
    bookLabel: 'Global Success (KNTT)',
    homePath: '/anh',
    hasFormulaTools: false,
  },
  {
    id: 'hoa11',
    name: 'Hóa Học 11',
    shortName: 'Hóa Học 11',
    glyph: 'H',
    bookLabel: 'SGK Kết nối tri thức',
    homePath: '/hoa',
    hasFormulaTools: false,
  },
];

export const EXTERNAL_SUBJECTS = [
  {
    id: 'portal11',
    name: 'Portal Lớp 11',
    shortName: 'Portal 11',
    glyph: '11',
    bookLabel: 'Lịch tổ hợp & Thi liên hoàn',
    href: '/portal/',
    badgeClass: 'bg-[#0f172a] text-white',
  },
  {
    id: 'toan11',
    name: 'Toán 11',
    shortName: 'Toán 11',
    glyph: '∑',
    bookLabel: 'SGK Kết nối tri thức',
    href: '/toan11/',
    badgeClass: 'bg-[#2563eb] text-white',
  },
] as const;

export const COMING_SOON_SUBJECTS: readonly { name: string; glyph: string }[] = [];

export const LAST_SUBJECT_KEY = 'hoc11.lastSubject';
export const SHARED_PATHS = ['/toi', '/de-cuong', '/quan-tri', '/vui'] as const;

function isValidSubjectId(value: string | null | undefined): value is SubjectId {
  return value === 'vatli11' || value === 'anh11' || value === 'hoa11';
}

export function isSharedPath(pathname: string): boolean {
  return SHARED_PATHS.some((base) => pathname === base || pathname.startsWith(`${base}/`));
}

export function getSubjectFromPath(pathname: string): SubjectId {
  if (pathname === '/anh' || pathname.startsWith('/anh/')) {
    return 'anh11';
  }
  if (pathname === '/hoa' || pathname.startsWith('/hoa/')) {
    return 'hoa11';
  }
  return 'vatli11';
}

export function resolveActiveSubject(pathname: string, last?: string | null): SubjectId {
  if (isSharedPath(pathname)) {
    return isValidSubjectId(last) ? last : 'vatli11';
  }
  return getSubjectFromPath(pathname);
}

export function getSubjectConfig(id: SubjectId): SubjectConfig {
  return SUBJECTS.find((s) => s.id === id) ?? SUBJECTS[0];
}
