import { requirePermission } from '@/lib/permission';
import { prisma } from '@/lib/prisma';
import { UserFormDialog } from './user-form-dialog';
import { UsersList } from './users-list';

const PAGE_SIZE = 10;

export default async function UsersPage() {
  const session = await requirePermission('users:view');
  const organizationId = session.user.organizationId;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'asc' },
      take: PAGE_SIZE,
    }),
    prisma.user.count({ where: { organizationId } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Utilisateurs</h1>
        <p className="text-muted-foreground">{total} utilisateur(s)</p>
      </div>

      <UsersList
        initialUsers={users}
        initialHasMore={users.length < total}
        currentUserId={session.user.id}
        formDialog={<UserFormDialog />}
      />
    </div>
  );
}