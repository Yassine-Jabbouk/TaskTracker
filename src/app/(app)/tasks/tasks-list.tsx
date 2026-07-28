'use client';

import { useState, useTransition, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2 } from 'lucide-react';
import { searchTasks } from './actions';

const statusLabels: Record<string, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  IN_REVIEW: 'En revue',
  DONE: 'Terminé',
};

const priorityColors: Record<string, string> = {
  LOW: 'bg-slate-100 text-slate-700',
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

const priorityBarColors: Record<string, string> = {
  LOW: '#94a3b8',
  MEDIUM: '#3b82f6',
  HIGH: '#f97316',
  URGENT: '#ef4444',
};

type Task = {
  id: string;
  title: string;
  status: string;
  priority: string;
  progress: number;
  project: { name: string } | null;
  assignees: { name: string }[];
};

export function TasksList({
  initialTasks,
  initialHasMore,
  canCreate,
  formDialog,
}: {
  initialTasks: Task[];
  initialHasMore: boolean;
  canCreate: boolean;
  formDialog: React.ReactNode;
}) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [tasks, setTasks] = useState(initialTasks);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isPending, startTransition] = useTransition();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    setTasks(initialTasks);
    setHasMore(initialHasMore);
  }, [initialTasks, initialHasMore]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      startTransition(async () => {
        const result = await searchTasks(query, status, 0);
        setTasks(result.tasks);
        setHasMore(result.hasMore);
      });
    }, 350);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, status]);

  async function handleLoadMore() {
    startTransition(async () => {
      const result = await searchTasks(query, status, tasks.length);
      setTasks((prev) => [...prev, ...result.tasks]);
      setHasMore(result.hasMore);
    });
  }

  function toggleStatus(key: string) {
    setStatus((prev) => (prev === key ? undefined : key));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher une tâche..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        {canCreate && formDialog}
      </div>

      <div className="flex gap-2 flex-wrap">
        {Object.entries(statusLabels).map(([key, label]) => (
          <Badge
            key={key}
            variant={status === key ? 'default' : 'outline'}
            className="cursor-pointer transition-all duration-150 hover:scale-105"
            onClick={() => toggleStatus(key)}
          >
            {label}
          </Badge>
        ))}
      </div>

      {tasks.length === 0 && !isPending ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-muted-foreground">Aucune tâche trouvée.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="space-y-2">
            {tasks.map((task, i) => (
              <Link key={task.id} href={`/tasks/${task.id}`}>
                <Card
                  className="card-hover animate-in fade-in slide-in-from-bottom-1 overflow-hidden"
                  style={{
                    animationDelay: `${Math.min(i, 10) * 40}ms`,
                    animationDuration: '350ms',
                    animationFillMode: 'backwards',
                    borderLeftWidth: '4px',
                    borderLeftColor: priorityBarColors[task.priority],
                  }}
                >
                  <CardContent className="p-4 flex items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <p className="font-medium truncate">{task.title}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {task.project?.name ?? 'Sans projet'} •{' '}
                        {task.assignees.map((a) => a.name).join(', ') || 'Non assigné'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="hidden sm:flex items-center gap-2 w-24">
                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary transition-all duration-500 ease-out"
                            style={{ width: `${task.progress}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono text-muted-foreground w-8">
                          {task.progress}%
                        </span>
                      </div>
                      <Badge className={priorityColors[task.priority]}>
                        {priorityLabels[task.priority]}
                      </Badge>
                      <Badge variant="outline">{statusLabels[task.status]}</Badge>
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