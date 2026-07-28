import { redirect } from 'next/navigation';
import { auth } from '../../../auth';
import { Sidebar } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect('/authentification');
  }

  return (
    <div className="flex">
      <Sidebar role={session.user.role} />
      <div className="flex-1 md:ml-64">
        <Topbar
          userName={session.user.name ?? ''}
          userRole={session.user.role}
        />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}