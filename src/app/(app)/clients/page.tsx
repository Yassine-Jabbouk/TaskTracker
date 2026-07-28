import { requirePermission, hasPermission } from '@/lib/permission';
import { prisma } from '@/lib/prisma';
import { ClientFormDialog } from './client-form-dialog';
import { ClientsList } from './clients-list';

const PAGE_SIZE = 9;

export default async function ClientsPage() {
  const session = await requirePermission('clients:view');
  const organizationId = session.user.organizationId;
  const canCreate = hasPermission(session.user.role, 'clients:create');
  const canEdit = hasPermission(session.user.role, 'clients:edit');

  const [clients, total] = await Promise.all([
    prisma.client.findMany({
      where: { organizationId },
      include: { projects: true },
      orderBy: { createdAt: 'desc' },
      take: PAGE_SIZE,
    }),
    prisma.client.count({ where: { organizationId } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Clients</h1>
        <p className="text-muted-foreground">{total} client(s)</p>
      </div>

      <ClientsList
        initialClients={clients}
        initialHasMore={clients.length < total}
        canEdit={canEdit}
        formDialog={canCreate ? <ClientFormDialog /> : null}
      />
    </div>
  );
}