'use client';

import { useState, useTransition, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2, UsersRound } from 'lucide-react';
import { searchTeams } from './actions';
import { TeamActionsMenu } from './team-actions-menu';

type User = { id: string; name: string };
type Team = {
  id: string;
  name: string;
  leaderId: string | null;
  leader: { name: string } | null;
  members: { id: string; name: string }[];
  projects: { id: string }[];
};

export function TeamsList({
  initialTeams,
  initialHasMore,
  canEdit,
  users,
  formDialog,
}: {
  initialTeams: Team[];
  initialHasMore: boolean;
  canEdit: boolean;
  users: User[];
  formDialog: React.ReactNode;
}) {
  const [query, setQuery] = useState('');
  const [teams, setTeams] = useState(initialTeams);
  const [hasMore, setHasMore] = useState(initialHasMore);
  useEffect(() => {
  setTeams(initialTeams);
  setHasMore(initialHasMore);
}, [initialTeams, initialHasMore]);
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
        const result = await searchTeams(query, 0);
        setTeams(result.teams);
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
      const result = await searchTeams(query, teams.length);
      setTeams((prev) => [...prev, ...result.teams]);
      setHasMore(result.hasMore);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher une équipe..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        {formDialog}
      </div>

      {teams.length === 0 && !isPending ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <UsersRound className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-muted-foreground">Aucune équipe trouvée.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teams.map((team, i) => (
              <Card
                key={team.id}
                className="card-hover animate-in fade-in slide-in-from-bottom-2"
                style={{
                  animationDelay: `${Math.min(i, 8) * 50}ms`,
                  animationDuration: '400ms',
                  animationFillMode: 'backwards',
                }}
              >
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-accent p-2">
                      <UsersRound className="h-4 w-4 text-accent-foreground" />
                    </div>
                    <CardTitle className="text-base">{team.name}</CardTitle>
                  </div>
                  {canEdit && <TeamActionsMenu team={team} users={users} />}
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Responsable : {team.leader?.name ?? 'Aucun'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {team.members.length} membre(s)
                    {team.members.length > 0 && (
                      <span className="block text-xs mt-1">
                        {team.members.map((m) => m.name).join(', ')}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground pt-2 border-t font-mono">
                    {team.projects.length} projet(s) associé(s)
                  </p>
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