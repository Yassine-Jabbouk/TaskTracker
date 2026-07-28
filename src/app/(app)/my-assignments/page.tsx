import { requirePermission } from '@/lib/permission';
import { prisma } from '@/lib/prisma';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TaskQuickUpdate } from './task-quick-update';
import Link from 'next/link';
import { ClipboardList } from 'lucide-react';

const statusLabels: Record<string, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  IN_REVIEW: 'En revue',
  DONE: 'Terminé',
};

const priorityColors: Record<string, string> = {
  LOW: 'bg-gray-100 text-gray-700',
  MEDIUM: 'bg-blue-100 text-blue-700',
  HIGH: 'bg-orange-100 text-orange-700',
  URGENT: 'bg-red-100 text-red-700',
};

const priorityLabels: Record<string, string> = {
  LOW: 'Basse',
  MEDIUM: 'Moyenne',
  HIGH: 'Haute',
  URGENT: 'Urgente',
};

export default async function MyAssignmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const session = await requirePermission('my-assignments:view');
  const userId = session.user.id;

  const tasks = await prisma.task.findMany({
    where: {
      assignees: { some: { id: userId } },
      ...(status ? { status: status as any } : {}),
    },
    include: { project: true, taskType: true },
    orderBy: [{ dueDate: 'asc' }, { priority: 'desc' }],
  });

  const myProjects = await prisma.project.findMany({
    where: { members: { some: { id: userId } } },
    include: { client: true, tasks: true },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Mes affectations</h1>
        <p className="text-muted-foreground">
          {tasks.length} tâche(s) qui vous sont assignées
        </p>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Link href="/my-assignments">
          <Badge variant={!status ? 'default' : 'outline'}>Toutes</Badge>
        </Link>
        {Object.entries(statusLabels).map(([key, label]) => (
          <Link key={key} href={`/my-assignments?status=${key}`}>
            <Badge variant={status === key ? 'default' : 'outline'}>{label}</Badge>
          </Link>
        ))}
      </div>

      {tasks.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <ClipboardList className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-muted-foreground">
              Aucune tâche assignée pour l'instant.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <Card key={task.id}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <Link
                      href={`/tasks/${task.id}`}
                      className="font-medium hover:underline"
                    >
                      {task.title}
                    </Link>
                    <p className="text-xs text-muted-foreground mt-1">
                      {task.project?.name ?? 'Sans projet'}
                      {task.dueDate &&
                        ` • Échéance : ${new Date(task.dueDate).toLocaleDateString('fr-FR')}`}
                    </p>
                  </div>
                  <Badge className={priorityColors[task.priority]}>
                    {priorityLabels[task.priority]}
                  </Badge>
                </div>

                <TaskQuickUpdate
                  taskId={task.id}
                  currentStatus={task.status}
                  currentProgress={task.progress}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {myProjects.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">
            Mes projets ({myProjects.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myProjects.map((project) => (
              <Link key={project.id} href={`/projects/${project.id}`}>
                <Card className="hover:shadow-md transition-shadow h-full">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{project.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">
                      {project.client?.name ?? 'Aucun client'} •{' '}
                      {project.tasks.length} tâche(s)
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}