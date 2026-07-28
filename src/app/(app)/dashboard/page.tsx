import { requirePermission } from '@/lib/permission';
import { prisma } from '@/lib/prisma';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { FolderKanban, CheckSquare, CircleCheckBig, Users, UsersRound, Building2 } from 'lucide-react';

const roleLabels: Record<string, string> = {
  ADMIN: 'Administrateur',
  PROJECT_MANAGER: 'Chef de projet',
  TEAM_LEADER: 'Responsable équipe',
  USER: 'Utilisateur',
  VIEWER: 'Lecteur',
};

export default async function DashboardPage() {
  const session = await requirePermission('dashboard:view');
  const organizationId = session.user.organizationId;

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
    { label: 'Projets', value: projectsCount, icon: FolderKanban, color: 'text-primary' },
    { label: 'Tâches actives', value: activeTasks, icon: CheckSquare, color: 'text-chart-2' },
    { label: 'Tâches terminées', value: doneTasks, icon: CircleCheckBig, color: 'text-chart-3' },
    { label: 'Utilisateurs', value: usersCount, icon: Users, color: 'text-primary' },
    { label: 'Équipes', value: teamsCount, icon: UsersRound, color: 'text-chart-2' },
    { label: 'Clients', value: clientsCount, icon: Building2, color: 'text-chart-3' },
  ];

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-primary p-6 sm:p-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:20px_20px] pointer-events-none" />
        <div className="relative">
          <p className="text-white/70 text-sm font-medium mb-1">
            {roleLabels[session.user.role] ?? session.user.role}
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Bonjour {session.user.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-white/70 text-sm mt-2">
            Voici un aperçu de votre organisation aujourd&apos;hui.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.label}
              className="card-hover animate-in fade-in slide-in-from-bottom-2"
              style={{ animationDelay: `${i * 60}ms`, animationDuration: '500ms', animationFillMode: 'backwards' }}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </CardTitle>
                <div className="rounded-lg bg-accent p-2">
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold font-mono tabular-nums">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}