'use client';

import {
  Database,
  Flag,
  Heart,
  History,
  Key,
  LayoutDashboard,
  LogOut,
  Menu,
  Megaphone,
  MessageCircle,
  ShieldCheck,
  UserSquare2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { useAppDispatch } from '../../../../core/store/hooks';
import { getUserFullName } from '../../../auth/domain/entities/AuthUser';
import { useRevokeMutation } from '../../../auth/data/api/authApi';
import { useAuth } from '../../../auth/presentation/hooks/useAuth';
import { signedOut } from '../../../auth/presentation/state/authSlice';
import { Avatar } from '../../../../shared/components';
import { cn } from '../../../../shared/utils/cn';

const NAV_ITEMS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/profiles', label: 'Profiles', icon: UserSquare2 },
  { href: '/admin/requests', label: 'Connection Requests', icon: Heart },
  { href: '/admin/conversations', label: 'Conversations', icon: MessageCircle },
  { href: '/admin/reports', label: 'Reports', icon: Flag },
  { href: '/admin/payments', label: 'Payments', icon: Wallet },
  { href: '/admin/security', label: 'Security', icon: Key },
  { href: '/admin/audit-log', label: 'Audit Log', icon: History },
  { href: '/admin/advertisements', label: 'Advertisements', icon: Megaphone, superAdminOnly: true },
  { href: '/admin/database', label: 'Database', icon: Database, superAdminOnly: true },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, tokens, isSuperAdmin } = useAuth();
  const [revoke] = useRevokeMutation();
  // The menu is a drawer below lg; on larger screens it is always shown and this is ignored.
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => e.key === 'Escape' && setIsMenuOpen(false);
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isMenuOpen]);

  const handleSignOut = async () => {
    if (tokens) revoke({ refreshToken: tokens.refreshToken }).catch(() => {});
    dispatch(signedOut());
    router.push('/sign-in');
  };

  return (
    <div className="flex min-h-screen bg-surface-muted">
      {isMenuOpen && (
        <div aria-hidden className="fixed inset-0 z-30 bg-overlay backdrop-blur-sm lg:hidden" onClick={() => setIsMenuOpen(false)} />
      )}

      <aside
        id="admin-menu"
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-ink transition-transform duration-300 lg:translate-x-0',
          isMenuOpen ? 'translate-x-0 shadow-elevated' : '-translate-x-full'
        )}
      >
        <button
          type="button"
          onClick={() => setIsMenuOpen(false)}
          aria-label="Close menu"
          className="absolute top-6 right-3 rounded-full p-1.5 text-white/60 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X size={18} />
        </button>
        <Link href="/admin" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-2.5 px-6 py-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-br from-primary-light to-primary shadow-glow">
            <ShieldCheck size={18} className="text-ink" />
          </div>
          <div>
            <span className="block font-display text-base font-semibold text-white">Admin</span>
            <span className="block text-[11px] text-white/50">Wedding Proposal</span>
          </div>
        </Link>

        <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-3">
          {NAV_ITEMS.filter((item) => !item.superAdminOnly || isSuperAdmin).map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                  active ? 'bg-linear-to-r from-primary-light to-primary text-ink shadow-glow' : 'text-white/70 hover:bg-white/10 hover:text-white'
                )}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          {user && (
            <>
              <div className="flex items-center gap-3 rounded-xl px-2 py-2">
                <Avatar name={getUserFullName(user)} size={38} ring />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">{getUserFullName(user)}</p>
                  <p className="truncate text-xs text-white/50">{user.email}</p>
                </div>
              </div>
              <button
                onClick={handleSignOut}
                className="mt-1 flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-danger/20 hover:text-danger"
              >
                <LogOut size={17} />
                Sign out
              </button>
            </>
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-white/10 bg-ink px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-label="Open menu"
            aria-controls="admin-menu"
            aria-expanded={isMenuOpen}
            className="rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white"
          >
            <Menu size={20} />
          </button>
          <Link href="/admin" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-primary-light to-primary">
              <ShieldCheck size={15} className="text-ink" />
            </span>
            <span className="font-display text-base font-semibold text-white">Admin</span>
          </Link>
        </header>
        <main className="flex min-w-0 flex-1 flex-col px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
