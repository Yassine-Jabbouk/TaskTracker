import { auth } from '../../../auth';
import { prisma } from '@/lib/prisma';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { FolderKanban, CheckSquare, Users, UsersRound, Building2 } from 'lucide-react';

export default async function DashboardPage() {
  const session = await auth();
  const organizationId = session!.user.organizationId;

  const [projectsCount, activeTasks, doneTasks, usersCount, teamsCount, clientsCount] =
    await Promise.all([
      prisma.project.count({ where: { organizationId } }),
      prisma.task.count({
        where: { project: { organizationId }, status: { not: 'DONE' } },
      }),
      prisma.task.count({
        where: { project: { organizationId }, status: 'DONE' },
      }),
      prisma.user.count({ where: { organizationId } }),
      prisma.team.count({ where: { organizationId } }),
      prisma.client.count({ where: { organizationId } }),
    ]);

  const stats = [
    { label: 'Projets', value: projectsCount, icon: FolderKanban },
    { label: 'Tâches actives', value: activeTasks, icon: CheckSquare },
    { label: 'Tâches terminées', value: doneTasks, icon: CheckSquare },
    { label: 'Utilisateurs', value: usersCount, icon: Users },
    { label: 'Équipes', value: teamsCount, icon: UsersRound },
    { label: 'Clients', value: clientsCount, icon: Building2 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Vue générale de votre organisation</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}