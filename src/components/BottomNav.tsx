import { NavLink } from 'react-router-dom';
import { BookOpen, PenTool, Calculator, User } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/hoc', label: 'Học', Icon: BookOpen },
  { to: '/luyen', label: 'Luyện', Icon: PenTool },
  { to: '/cong-thuc', label: 'Công thức', Icon: Calculator },
  { to: '/toi', label: 'Tôi', Icon: User },
] as const;

export function BottomNav() {
  return (
    <nav
      aria-label="Điều hướng chính"
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--bg-card)] md:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4 px-1 pt-1">
        {NAV_ITEMS.map(({ to, label, Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              className={({ isActive }) =>
                `flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[13px] font-semibold transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
