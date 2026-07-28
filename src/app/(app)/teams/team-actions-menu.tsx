'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { updateTeam, deleteTeam } from './actions';

type User = { id: string; name: string };
type Team = {
  id: string;
  name: string;
  leaderId: string | null;
  members: { id: string }[];
};

export function TeamActionsMenu({
  team,
  users,
}: {
  team: Team;
  users: User[];
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();

  const memberIdSet = new Set(team.members.map((m) => m.id));

  async function handleUpdate(formData: FormData) {
    setIsPending(true);
    setError(null);
    const result = await updateTeam(team.id, formData);
    setIsPending(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    setEditOpen(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm(`Confirmer la suppression de l'équipe "${team.name}" ?`)) return;

    const result = await deleteTeam(team.id);
    if (result?.error) {
      alert(result.error);
      return;
    }

    router.refresh();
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
            <DialogTitle>Modifier l'équipe</DialogTitle>
          </DialogHeader>
          <form action={handleUpdate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nom de l'équipe</Label>
              <Input id="name" name="name" defaultValue={team.name} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="leaderId">Responsable</Label>
              <Select name="leaderId" defaultValue={team.leaderId ?? undefined}>
                <SelectTrigger>
                  <SelectValue placeholder="Aucun responsable" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Membres</Label>
              <div className="border rounded-md p-3 space-y-2 max-h-32 overflow-y-auto">
                {users.map((user) => (
                  <label key={user.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="memberIds"
                      value={user.id}
                      defaultChecked={memberIdSet.has(user.id)}
                    />
                    {user.name}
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