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

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/projects', label: 'Projets', icon: FolderKanban },
  { href: '/tasks', label: 'Tâches', icon: CheckSquare },
  { href: '/my-assignments', label: 'Mes affectations', icon: ClipboardList },
  { href: '/users', label: 'Utilisateurs', icon: Users },
  { href: '/teams', label: 'Équipes', icon: UsersRound },
  { href: '/clients', label: 'Clients', icon: Building2 },
  { href: '/profile', label: 'Profil', icon: UserCircle },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex h-screen w-64 flex-col border-r bg-background fixed left-0 top-0">
      <div className="flex h-16 items-center border-b px-6">
        <span className="text-lg font-semibold">TaskTracker</span>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}