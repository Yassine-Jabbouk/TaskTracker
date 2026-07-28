import { redirect } from 'next/navigation';
import { auth } from '../../auth';

export type Role = 'ADMIN' | 'PROJECT_MANAGER' | 'TEAM_LEADER' | 'USER' | 'VIEWER';

export type Permission =
  | 'dashboard:view'
  | 'projects:view'
  | 'projects:create'
  | 'projects:edit'
  | 'projects:delete'
  | 'tasks:view'
  | 'tasks:create'
  | 'tasks:edit'
  | 'tasks:delete'
  | 'tasks:updateOwn'
  | 'my-assignments:view'
  | 'users:view'
  | 'users:manage'
  | 'teams:view'
  | 'teams:create'
  | 'teams:edit'
  | 'teams:delete'
  | 'clients:view'
  | 'clients:create'
  | 'clients:edit'
  | 'clients:delete'
  | 'profile:view';

const rolePermissions: Record<Role, Permission[]> = {
  ADMIN: [
    'dashboard:view',
    'projects:view', 'projects:create', 'projects:edit', 'projects:delete',
    'tasks:view', 'tasks:create', 'tasks:edit', 'tasks:delete', 'tasks:updateOwn',
    'my-assignments:view',
    'users:view', 'users:manage',
    'teams:view', 'teams:create', 'teams:edit', 'teams:delete',
    'clients:view', 'clients:create', 'clients:edit', 'clients:delete',
    'profile:view',
  ],
  PROJECT_MANAGER: [
    'dashboard:view',
    'projects:view', 'projects:create', 'projects:edit', 'projects:delete',
    'tasks:view', 'tasks:create', 'tasks:edit', 'tasks:delete', 'tasks:updateOwn',
    'my-assignments:view',
    'teams:view', 'teams:create', 'teams:edit', 'teams:delete',
    'clients:view', 'clients:create', 'clients:edit', 'clients:delete',
    'profile:view',
  ],
  TEAM_LEADER: [
    'dashboard:view',
    'projects:view',
    'tasks:view', 'tasks:create', 'tasks:edit', 'tasks:updateOwn',
    'my-assignments:view',
    'teams:view',
    'profile:view',
  ],
  USER: [
    'dashboard:view',
    'my-assignments:view',
    'tasks:updateOwn',
    'profile:view',
  ],
  VIEWER: [
    'dashboard:view',
    'projects:view',
    'tasks:view',
    'teams:view',
    'clients:view',
    'profile:view',
  ],
};

export function hasPermission(role: string, permission: Permission): boolean {
  const permissions = rolePermissions[role as Role];
  if (!permissions) return false;
  return permissions.includes(permission);
}

export function hasAnyPermission(role: string, permissions: Permission[]): boolean {
  return permissions.some((p) => hasPermission(role, p));
}

export async function requirePermission(permission: Permission) {
  const session = await auth();
  if (!session?.user) {
    redirect('/authentification');
  }
  if (!hasPermission(session.user.role, permission)) {
    redirect('/dashboard');
  }
  return session;
}