import { requirePermission, hasPermission } from '@/lib/permission';
import { prisma } from '@/lib/prisma';
import { TaskFormDialog } from './task-form-dialog';
import { TasksList } from './tasks-list';

const PAGE_SIZE = 10;

export default async function TasksPage() {
  const session = await requirePermission('tasks:view');
  const organizationId = session.user.organizationId;
  const canCreate = hasPermission(session.user.role, 'tasks:create');

  const [tasks, total, allProjects, users, taskTypes] = await Promise.all([
    prisma.task.findMany({
      where: { project: { organizationId } },
      include: { project: true, assignees: true, taskType: true },
      orderBy: { createdAt: 'desc' },
      take: PAGE_SIZE,
    }),
    prisma.task.count({ where: { project: { organizationId } } }),
    prisma.project.findMany({
      where: { organizationId },
      include: { teams: { include: { members: true } } },
    }),
    prisma.user.findMany({ where: { organizationId } }),
    prisma.taskType.findMany({ where: { organizationId } }),
  ]);

  // TEAM_LEADER : ne peut créer des tâches que pour les projets où l'équipe qu'il dirige est assignée
  const assignableProjects =
    session.user.role === 'TEAM_LEADER'
      ? allProjects.filter((p) =>
          p.teams.some((t) => t.members.some((m) => m.id === session.user.id))
        )
      : allProjects;

  // Pour chaque projet ayant au moins une équipe assignée, la liste des membres autorisés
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
      <div>
        <h1 className="text-2xl font-bold">Tâches</h1>
        <p className="text-muted-foreground">{total} tâche(s)</p>
      </div>

      <TasksList
        initialTasks={tasks}
        initialHasMore={tasks.length < total}
        canCreate={canCreate}
        formDialog={
          <TaskFormDialog
            projects={assignableProjects.map((p) => ({ id: p.id, name: p.name }))}
            users={users}
            taskTypes={taskTypes}
            projectTeamMembers={projectTeamMembers}
          />
        }
      />
    </div>
  );
}