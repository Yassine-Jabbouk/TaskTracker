'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  ClipboardList,
  Users,
  UsersRound,
  Building2,
  UserCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { hasPermission, type Permission } from '@/lib/permission';

export const navItems: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  permission: Permission;
}[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, permission: 'dashboard:view' },
  { href: '/projects', label: 'Projets', icon: FolderKanban, permission: 'projects:view' },
  { href: '/tasks', label: 'Tâches', icon: CheckSquare, permission: 'tasks:view' },
  { href: '/my-assignments', label: 'Mes affectations', icon: ClipboardList, permission: 'my-assignments:view' },
  { href: '/users', label: 'Utilisateurs', icon: Users, permission: 'users:view' },
  { href: '/teams', label: 'Équipes', icon: UsersRound, permission: 'teams:view' },
  { href: '/clients', label: 'Clients', icon: Building2, permission: 'clients:view' },
  { href: '/profile', label: 'Profil', icon: UserCircle, permission: 'profile:view' },
];

export function NavLinks({
  role,
  onNavigate,
}: {
  role: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const visibleItems = navItems.filter((item) => hasPermission(role, item.permission));

  return (
    <nav className="relative flex-1 space-y-1 p-4">
      {visibleItems.map((item) => {
        const isActive = pathname === item.href;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150',
              isActive
                ? 'bg-white/15 text-white shadow-sm'
                : 'text-white/60 hover:bg-white/10 hover:text-white hover:translate-x-0.5'
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar({ role }: { role: string }) {
  return (
    <aside className="hidden md:flex h-screen w-64 flex-col bg-primary fixed left-0 top-0 overflow-hidden">
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:20px_20px] pointer-events-none" />

      <div className="relative flex h-16 items-center gap-2.5 border-b border-white/10 px-6 shrink-0">
        <div className="rounded-lg bg-white/15 p-1.5">
          <LayoutDashboard className="h-4 w-4 text-white" />
        </div>
        <span className="text-lg font-semibold tracking-tight text-white">
          TaskTracker
        </span>
      </div>

      <NavLinks role={role} />
    </aside>
  );
}