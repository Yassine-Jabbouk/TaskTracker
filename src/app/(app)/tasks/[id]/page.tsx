import { notFound } from 'next/navigation';
import { requirePermission, hasPermission } from '@/lib/permission';
import { prisma } from '@/lib/prisma';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TaskActionsMenu } from './task-actions-menu';
import Link from 'next/link';

const statusLabels: Record<string, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  IN_REVIEW: 'En revue',
  DONE: 'Terminé',
};

const priorityLabels: Record<string, string> = {
  LOW: 'Basse',
  MEDIUM: 'Moyenne',
  HIGH: 'Haute',
  URGENT: 'Urgente',
};

const priorityColors: Record<string, string> = {
  LOW: 'bg-gray-100 text-gray-700',
  MEDIUM: 'bg-blue-100 text-blue-700',
  HIGH: 'bg-orange-100 text-orange-700',
  URGENT: 'bg-red-100 text-red-700',
};

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requirePermission('tasks:view');
  const organizationId = session.user.organizationId;
  const canEdit = hasPermission(session.user.role, 'tasks:edit');

  const [task, allProjects, users, taskTypes] = await Promise.all([
    prisma.task.findFirst({
      where: { id, project: { organizationId } },
      include: { project: true, assignees: true, taskType: true },
    }),
    prisma.project.findMany({
      where: { organizationId },
      include: { teams: { include: { members: true } } },
    }),
    prisma.user.findMany({ where: { organizationId } }),
    prisma.taskType.findMany({ where: { organizationId } }),
  ]);

  if (!task) {
    notFound();
  }

  const projectTeamMembers: Record<string, { id: string; name: string }[]> = {};
  for (const p of allProjects) {
    if (p.teams.length > 0) {
      const map = new Map<string, { id: string; name: string }>();
      for (const t of p.teams) {
        for (const m of t.members) map.set(m.id, { id: m.id, name: m.name });
      }
      projectTeamMembers[p.id] = Array.from(map.values());
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{task.title}</h1>
            <Badge className={priorityColors[task.priority]}>
              {priorityLabels[task.priority]}
            </Badge>
            <Badge variant="outline">{statusLabels[task.status]}</Badge>
          </div>
          <p className="text-muted-foreground mt-1">
            {task.description || 'Aucune description'}
          </p>
          {task.project && (
            <Link
              href={`/projects/${task.project.id}`}
              className="text-sm text-primary hover:underline mt-1 inline-block"
            >
              Projet : {task.project.name}
            </Link>
          )}
        </div>
        {canEdit && (
          <TaskActionsMenu
            task={task}
            projects={allProjects.map((p) => ({ id: p.id, name: p.name }))}
            users={users}
            taskTypes={taskTypes}
            projectTeamMembers={projectTeamMembers}
          />
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Progression</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-700 ease-out"
                  style={{ width: `${task.progress}%` }}
                />
              </div>
              <span className="text-sm font-mono font-medium">{task.progress}%</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Échéance</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-medium">
              {task.dueDate
                ? new Date(task.dueDate).toLocaleDateString('fr-FR')
                : 'Aucune échéance'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Assigné à</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-medium">
              {task.assignees.map((a) => a.name).join(', ') || 'Non assigné'}
            </p>
          </CardContent>
        </Card>
      </div>

      {task.taskType && (
        <p className="text-sm text-muted-foreground">
          Type : <span className="font-medium">{task.taskType.name}</span>
        </p>
      )}
    </div>
  );
}