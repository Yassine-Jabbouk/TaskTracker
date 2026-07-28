import { requirePermission, hasPermission } from '@/lib/permission';
import { prisma } from '@/lib/prisma';
import { ProjectFormDialog } from './project-form-dialog';
import { ProjectsList } from './projects-list';

const PAGE_SIZE = 9;

export default async function ProjectsPage() {
  const session = await requirePermission('projects:view');
  const organizationId = session.user.organizationId;
  const canCreate = hasPermission(session.user.role, 'projects:create');

  const [projects, total, clients, teams] = await Promise.all([
    prisma.project.findMany({
      where: { organizationId },
      include: { client: true, tasks: true, teams: true },
      orderBy: { createdAt: 'desc' },
      take: PAGE_SIZE,
    }),
    prisma.project.count({ where: { organizationId } }),
    prisma.client.findMany({ where: { organizationId } }),
    prisma.team.findMany({
      where: { organizationId },
      include: { members: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Projets</h1>
        <p className="text-muted-foreground">{total} projet(s) au total</p>
      </div>

      <ProjectsList
        initialProjects={projects}
        initialHasMore={projects.length < total}
        canCreate={canCreate}
        formDialog={<ProjectFormDialog clients={clients} teams={teams} />}
      />
    </div>
  );
}