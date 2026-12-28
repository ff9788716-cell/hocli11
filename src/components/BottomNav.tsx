import { NavLink } from 'react-router-dom';
import { BookOpen, BookText, Calculator, ClipboardCheck, FileEdit, Home, PenTool, User } from 'lucide-react';
import type { SubjectId } from '@/subjects/registry';

const PHYSICS_NAV_ITEMS = [
  { to: '/', label: 'Trang chủ', Icon: Home, end: true },
  { to: '/hoc', label: 'Học', Icon: BookOpen, end: false },
  { to: '/luyen', label: 'Luyện', Icon: PenTool, end: false },
  { to: '/thi', label: 'Thi', Icon: ClipboardCheck, end: false },
  { to: '/cong-thuc', label: 'Sổ CT', Icon: Calculator, end: false },
  { to: '/toi', label: 'Tôi', Icon: User, end: false },
] as const;

const ENGLISH_NAV_ITEMS = [
  { to: '/anh', label: 'Trang chủ', Icon: Home, end: true },
  { to: '/anh/hoc', label: 'Học', Icon: BookOpen, end: false },
  { to: '/anh/luyen', label: 'Luyện', Icon: PenTool, end: false },
  { to: '/anh/thi', label: 'Thi', Icon: ClipboardCheck, end: false },
  { to: '/anh/tu-vung', label: 'Từ vựng', Icon: BookText, end: false },
  { to: '/toi', label: 'Tôi', Icon: User, end: false },
] as const;

const CHEMISTRY_NAV_ITEMS = [
  { to: '/hoa', label: 'Trang chủ', Icon: Home, end: true },
  { to: '/hoa/ly-thuyet', label: 'Lý thuyết', Icon: BookOpen, end: false },
  { to: '/hoa/luyen', label: 'Luyện', Icon: PenTool, end: false },
  { to: '/hoa/tu-luan', label: 'Tự luận', Icon: FileEdit, end: false },
  { to: '/hoa/thi', label: 'Thi', Icon: ClipboardCheck, end: false },
  { to: '/toi', label: 'Tôi', Icon: User, end: false },
] as const;

interface BottomNavProps {
  subjectId: SubjectId;
}

export function BottomNav({ subjectId }: BottomNavProps) {
  const items =
    subjectId === 'anh11'
      ? ENGLISH_NAV_ITEMS
      : subjectId === 'hoa11'
        ? CHEMISTRY_NAV_ITEMS
        : PHYSICS_NAV_ITEMS;

  return (
    <nav
      aria-label="Điều hướng chính"
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-card)] md:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-6 gap-0.5 px-0.5 pt-1">
        {items.map(({ to, label, Icon, end }) => (
          <li key={to} className="min-w-0">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1 text-[10px] font-semibold leading-tight whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
