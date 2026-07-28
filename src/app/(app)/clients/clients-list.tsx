'use client';

import { useState, useTransition, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2, Building2 } from 'lucide-react';
import { searchClients } from './actions';
import { ClientActionsMenu } from './client-actions-menu';

type Client = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  projects: { id: string }[];
};

export function ClientsList({
  initialClients,
  initialHasMore,
  canEdit,
  formDialog,
}: {
  initialClients: Client[];
  initialHasMore: boolean;
  canEdit: boolean;
  formDialog: React.ReactNode;
}) {
  const [query, setQuery] = useState('');
  const [clients, setClients] = useState(initialClients);
  const [hasMore, setHasMore] = useState(initialHasMore);
  useEffect(() => {
  setClients(initialClients);
  setHasMore(initialHasMore);
}, [initialClients, initialHasMore]);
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
        const result = await searchClients(query, 0);
        setClients(result.clients);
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
      const result = await searchClients(query, clients.length);
      setClients((prev) => [...prev, ...result.clients]);
      setHasMore(result.hasMore);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un client..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        {formDialog}
      </div>

      {clients.length === 0 && !isPending ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Building2 className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-muted-foreground">Aucun client trouvé.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clients.map((client, i) => (
              <Card
                key={client.id}
                className="card-hover animate-in fade-in slide-in-from-bottom-2"
                style={{
                  animationDelay: `${Math.min(i, 8) * 50}ms`,
                  animationDuration: '400ms',
                  animationFillMode: 'backwards',
                }}
              >
                <CardContent className="p-5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="rounded-lg bg-accent p-2 shrink-0">
                        <Building2 className="h-4 w-4 text-accent-foreground" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold truncate">{client.name}</h3>
                        {client.company && (
                          <p className="text-xs text-muted-foreground truncate">
                            {client.company}
                          </p>
                        )}
                      </div>
                    </div>
                    {canEdit && <ClientActionsMenu client={client} />}
                  </div>
                  <p className="text-sm text-muted-foreground">{client.email}</p>
                  {client.phone && (
                    <p className="text-sm text-muted-foreground">{client.phone}</p>
                  )}
                  <p className="text-xs text-muted-foreground pt-2 border-t font-mono">
                    {client.projects.length} projet(s) associé(s)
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