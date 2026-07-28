import { requirePermission, hasPermission } from '@/lib/permission';
import { prisma } from '@/lib/prisma';
import { TaskFormDialog } from './task-form-dialog';
import { TasksList } from './tasks-list';

const PAGE_SIZE = 10;

export default async function TasksPage() {
  const session = await requirePermission('tasks:view');
  const organizationId = session.user.organizationId;
  const canCreate = hasPermission(session.user.role, 'tasks:create');

  const [tasks, total, projects, users, taskTypes] = await Promise.all([
    prisma.task.findMany({
      where: { project: { organizationId } },
      include: { project: true, assignees: true, taskType: true },
      orderBy: { createdAt: 'desc' },
      take: PAGE_SIZE,
    }),
    prisma.task.count({ where: { project: { organizationId } } }),
    prisma.project.findMany({ where: { organizationId } }),
    prisma.user.findMany({ where: { organizationId } }),
    prisma.taskType.findMany({ where: { organizationId } }),
  ]);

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
          <TaskFormDialog projects={projects} users={users} taskTypes={taskTypes} />
        }
      />
    </div>
  );
}