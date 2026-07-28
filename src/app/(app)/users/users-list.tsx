'use client';

import { useState, useTransition, useEffect, useRef } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2 } from 'lucide-react';
import { searchUsers } from './actions';
import { UserActionsMenu } from './user-actions-menu';

const roleLabels: Record<string, string> = {
  ADMIN: 'Administrateur',
  PROJECT_MANAGER: 'Chef de projet',
  TEAM_LEADER: 'Responsable équipe',
  USER: 'Utilisateur',
  VIEWER: 'Lecteur',
};

const roleColors: Record<string, string> = {
  ADMIN: 'bg-purple-100 text-purple-700',
  PROJECT_MANAGER: 'bg-blue-100 text-blue-700',
  TEAM_LEADER: 'bg-teal-100 text-teal-700',
  USER: 'bg-gray-100 text-gray-700',
  VIEWER: 'bg-slate-100 text-slate-500',
};

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export function UsersList({
  initialUsers,
  initialHasMore,
  currentUserId,
  formDialog,
}: {
  initialUsers: User[];
  initialHasMore: boolean;
  currentUserId: string;
  formDialog: React.ReactNode;
}) {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState(initialUsers);
  const [hasMore, setHasMore] = useState(initialHasMore);
  useEffect(() => {
  setUsers(initialUsers);
  setHasMore(initialHasMore);
}, [initialUsers, initialHasMore]);
  const [isPending, startTransition] = useTransition();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      startTransition(async () => {
        const result = await searchUsers(query, 0);
        setUsers(result.users);
        setHasMore(result.hasMore);
      });
    }, 350);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  async function handleLoadMore() {
    startTransition(async () => {
      const result = await searchUsers(query, users.length);
      setUsers((prev) => [...prev, ...result.users]);
      setHasMore(result.hasMore);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un utilisateur..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        {formDialog}
      </div>

      {users.length === 0 && !isPending ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-muted-foreground">Aucun utilisateur trouvé.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="space-y-2">
            {users.map((user) => (
              <Card key={user.id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={roleColors[user.role]}>
                      {roleLabels[user.role]}
                    </Badge>
                    <UserActionsMenu user={user} isSelf={user.id === currentUserId} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center">
              <Button variant="outline" onClick={handleLoadMore} disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Chargement...
                  </>
                ) : (
                  'Charger plus'
                )}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}