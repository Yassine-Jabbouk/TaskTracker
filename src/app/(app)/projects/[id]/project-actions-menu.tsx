'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { updateProject, deleteProject } from '../actions';

type Client = { id: string; name: string };
type Team = { id: string; name: string; members: { name: string }[] };
type Project = {
  id: string;
  name: string;
  description: string | null;
  status: string;
  clientId: string | null;
  startDate: Date | null;
  endDate: Date | null;
  teams: { id: string }[];
};

export function ProjectActionsMenu({
  project,
  clients,
  teams,
}: {
  project: Project;
  clients: Client[];
  teams: Team[];
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();

  const teamIdSet = new Set(project.teams.map((t) => t.id));

  async function handleUpdate(formData: FormData) {
    setIsPending(true);
    setError(null);
    const result = await updateProject(project.id, formData);
    setIsPending(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    setEditOpen(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm('Confirmer la suppression de ce projet ?')) return;

    const result = await deleteProject(project.id);
    if (result?.error) {
      alert(result.error);
      return;
    }

    router.push('/projects');
  }

  function formatDateInput(date: Date | null) {
    if (!date) return '';
    return new Date(date).toISOString().split('T')[0];
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setEditOpen(true)}>
            <Pencil className="h-4 w-4 mr-2" />
            Modifier
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleDelete} className="text-red-600">
            <Trash2 className="h-4 w-4 mr-2" />
            Supprimer
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Modifier le projet</DialogTitle>
          </DialogHeader>
          <form action={handleUpdate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nom du projet</Label>
              <Input id="name" name="name" defaultValue={project.name} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                rows={3}
                defaultValue={project.description ?? ''}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Statut</Label>
              <Select name="status" defaultValue={project.status}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PLANNED">Planifié</SelectItem>
                  <SelectItem value="IN_PROGRESS">En cours</SelectItem>
                  <SelectItem value="ON_HOLD">En pause</SelectItem>
                  <SelectItem value="COMPLETED">Terminé</SelectItem>
                  <SelectItem value="CANCELLED">Annulé</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="clientId">Client</Label>
              <Select name="clientId" defaultValue={project.clientId ?? undefined}>
                <SelectTrigger>
                  <SelectValue placeholder="Aucun client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Date de début</Label>
                <Input
                  id="startDate"
                  name="startDate"
                  type="date"
                  defaultValue={formatDateInput(project.startDate)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">Date de fin</Label>
                <Input
                  id="endDate"
                  name="endDate"
                  type="date"
                  defaultValue={formatDateInput(project.endDate)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Équipe(s) assignée(s)</Label>
              <div className="border rounded-md p-3 space-y-3 max-h-40 overflow-y-auto">
                {teams.map((team) => (
                  <label key={team.id} className="flex items-start gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="teamIds"
                      value={team.id}
                      defaultChecked={teamIdSet.has(team.id)}
                      className="mt-0.5"
                    />
                    <span>
                      {team.name}
                      <span className="block text-xs text-muted-foreground">
                        {team.members.map((m) => m.name).join(', ') || 'Aucun membre'}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}