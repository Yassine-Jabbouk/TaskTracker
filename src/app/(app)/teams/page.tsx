import { requirePermission, hasPermission } from '@/lib/permission';
import { prisma } from '@/lib/prisma';
import { TeamFormDialog } from './team-form-dialog';
import { TeamsList } from './teams-list';

const PAGE_SIZE = 9;

export default async function TeamsPage() {
  const session = await requirePermission('teams:view');
  const organizationId = session.user.organizationId;
  const canCreate = hasPermission(session.user.role, 'teams:create');
  const canEdit = hasPermission(session.user.role, 'teams:edit');

  const [teams, total, users] = await Promise.all([
    prisma.team.findMany({
      where: { organizationId },
      include: { leader: true, members: true, projects: true },
      orderBy: { createdAt: 'desc' },
      take: PAGE_SIZE,
    }),
    prisma.team.count({ where: { organizationId } }),
    prisma.user.findMany({ where: { organizationId } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Équipes</h1>
        <p className="text-muted-foreground">{total} équipe(s)</p>
      </div>

      <TeamsList
        initialTeams={teams}
        initialHasMore={teams.length < total}
        canEdit={canEdit}
        users={users}
        formDialog={canCreate ? <TeamFormDialog users={users} /> : null}
      />
    </div>
  );
}