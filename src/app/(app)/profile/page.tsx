import { requirePermission } from '@/lib/permission';
import { prisma } from '@/lib/prisma';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProfileForm } from './profile-form';

const roleLabels: Record<string, string> = {
  ADMIN: 'Administrateur',
  PROJECT_MANAGER: 'Chef de projet',
  TEAM_LEADER: 'Responsable équipe',
  USER: 'Utilisateur',
  VIEWER: 'Lecteur',
};

export default async function ProfilePage() {
  const session = await requirePermission('profile:view');

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user) return null;

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-bold">Mon profil</h1>
        <p className="text-muted-foreground">
          Rôle : {roleLabels[user.role]}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Informations personnelles</CardTitle>
        </CardHeader>
        <CardContent>
          <ProfileForm
            user={{ name: user.name, email: user.email }}
          />
        </CardContent>
      </Card>
    </div>
  );
}