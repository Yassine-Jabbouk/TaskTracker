import { notFound } from 'next/navigation';
import { requirePermission, hasPermission } from '@/lib/permission';
import { prisma } from '@/lib/prisma';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ProjectActionsMenu } from './project-actions-menu';
import Link from 'next/link';
import { CheckSquare } from 'lucide-react';

const statusLabels: Record<string, string> = {
  PLANNED: 'Planifié',
  IN_PROGRESS: 'En cours',
  ON_HOLD: 'En pause',
  COMPLETED: 'Terminé',
  CANCELLED: 'Annulé',
};

const statusColors: Record<string, string> = {
  PLANNED: 'bg-blue-100 text-blue-700',
  IN_PROGRESS: 'bg-amber-100 text-amber-700',
  ON_HOLD: 'bg-orange-100 text-orange-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

const taskStatusLabels: Record<string, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  IN_REVIEW: 'En revue',
  DONE: 'Terminé',
};

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requirePermission('projects:view');
  const organizationId = session.user.organizationId;
  const canEdit = hasPermission(session.user.role, 'projects:edit');

  const [project, clients, teams] = await Promise.all([
    prisma.project.findFirst({
      where: { id, organizationId },
      include: {
        client: true,
        teams: { include: { members: true } },
        tasks: {
          include: { assignees: true, taskType: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    }),
    prisma.client.findMany({ where: { organizationId } }),
    prisma.team.findMany({
      where: { organizationId },
      include: { members: true },
    }),
  ]);

  if (!project) {
    notFound();
  }

  const allMembers = Array.from(
    new Map(
      project.teams.flatMap((t) => t.members.map((m) => [m.id, m]))
    ).values()
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{project.name}</h1>
            <Badge className={statusColors[project.status]}>
              {statusLabels[project.status]}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1">
            {project.description || 'Aucune description'}
          </p>
        </div>
        {canEdit && (
          <ProjectActionsMenu project={project} clients={clients} teams={teams} />
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Client</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-medium">{project.client?.name ?? 'Aucun client'}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Période</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-medium text-sm">
              {project.startDate
                ? new Date(project.startDate).toLocaleDateString('fr-FR')
                : '—'}{' '}
              →{' '}
              {project.endDate
                ? new Date(project.endDate).toLocaleDateString('fr-FR')
                : '—'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              Équipe(s) assignée(s)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {project.teams.length === 0 ? (
              <p className="font-medium text-sm text-muted-foreground">Aucune</p>
            ) : (
              <>
                <p className="font-medium text-sm">
                  {project.teams.map((t) => t.name).join(', ')}
                </p>
                <span className="block text-xs text-muted-foreground font-normal mt-1">
                  {allMembers.length} membre(s) : {allMembers.map((m) => m.name).join(', ')}
                </span>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Tâches ({project.tasks.length})</h2>
        </div>

        {project.tasks.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-10 text-center">
              <CheckSquare className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-muted-foreground">
                Aucune tâche pour ce projet pour l'instant.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {project.tasks.map((task) => (
              <Link key={task.id} href={`/tasks/${task.id}`}>
                <Card className="hover:shadow-sm transition-shadow">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium">{task.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {task.assignees.map((a) => a.name).join(', ') || 'Non assigné'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground">
                        {task.progress}%
                      </span>
                      <Badge variant="outline">
                        {taskStatusLabels[task.status]}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}