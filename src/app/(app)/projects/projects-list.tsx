'use client';

import { useState, useTransition, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2 } from 'lucide-react';
import { searchProjects } from './actions';

const statusLabels: Record<string, string> = {
  PLANNED: 'Planifié',
  IN_PROGRESS: 'En cours',
  ON_HOLD: 'En pause',
  COMPLETED: 'Terminé',
  CANCELLED: 'Annulé',
};

const statusColors: Record<string, string> = {
  PLANNED: 'bg-blue-100 text-blue-700',
  IN_PROGRESS: 'bg-amber-100 text-amber-700',
  ON_HOLD: 'bg-orange-100 text-orange-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

const statusBarColors: Record<string, string> = {
  PLANNED: '#3b82f6',
  IN_PROGRESS: '#f59e0b',
  ON_HOLD: '#f97316',
  COMPLETED: '#10b981',
  CANCELLED: '#ef4444',
};

type Project = {
  id: string;
  name: string;
  description: string | null;
  status: string;
  client: { name: string } | null;
  tasks: { id: string }[];
  teams: { id: string; name: string }[];
};

export function ProjectsList({
  initialProjects,
  initialHasMore,
  canCreate,
  formDialog,
}: {
  initialProjects: Project[];
  initialHasMore: boolean;
  canCreate: boolean;
  formDialog: React.ReactNode;
}) {
  const [query, setQuery] = useState('');
  const [projects, setProjects] = useState(initialProjects);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isPending, startTransition] = useTransition();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Resynchronise avec les données fraîches du serveur après une création/modification
  useEffect(() => {
    setProjects(initialProjects);
    setHasMore(initialHasMore);
  }, [initialProjects, initialHasMore]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      startTransition(async () => {
        const result = await searchProjects(query, 0);
        setProjects(result.projects);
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
      const result = await searchProjects(query, projects.length);
      setProjects((prev) => [...prev, ...result.projects]);
      setHasMore(result.hasMore);
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un projet..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        {canCreate && formDialog}
      </div>

      {projects.length === 0 && !isPending ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-muted-foreground">
              {query ? 'Aucun projet ne correspond à votre recherche.' : "Aucun projet pour l'instant."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project, i) => (
              <Link key={project.id} href={`/projects/${project.id}`}>
                <Card
                  className="card-hover h-full animate-in fade-in slide-in-from-bottom-2 overflow-hidden"
                  style={{
                    animationDelay: `${Math.min(i, 8) * 50}ms`,
                    animationDuration: '400ms',
                    animationFillMode: 'backwards',
                    borderLeftWidth: '4px',
                    borderLeftColor: statusBarColors[project.status],
                  }}
                >
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold">{project.name}</h3>
                      <Badge className={statusColors[project.status]}>
                        {statusLabels[project.status]}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {project.description || 'Aucune description'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {project.teams.length > 0
                        ? project.teams.map((t) => t.name).join(', ')
                        : 'Aucune équipe assignée'}
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                      <span>{project.client?.name ?? 'Aucun client'}</span>
                      <span className="font-mono">{project.tasks.length} tâche(s)</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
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