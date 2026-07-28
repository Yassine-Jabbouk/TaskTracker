'use client';

import { useState, useMemo } from 'react';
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
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { createTask } from './actions';

type Project = { id: string; name: string };
type User = { id: string; name: string };
type TaskType = { id: string; name: string };

export function TaskFormDialog({
  projects,
  users,
  taskTypes,
  projectTeamMembers,
}: {
  projects: Project[];
  users: User[];
  taskTypes: TaskType[];
  // Pour chaque projet ayant une équipe assignée : liste des membres autorisés.
  // Un projet absent de cette map = pas de restriction (tous les users org sont proposés).
  projectTeamMembers: Record<string, User[]>;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const router = useRouter();

  const eligibleUsers = useMemo(() => {
    if (selectedProjectId && projectTeamMembers[selectedProjectId]) {
      return projectTeamMembers[selectedProjectId];
    }
    return users;
  }, [selectedProjectId, projectTeamMembers, users]);

  async function handleSubmit(formData: FormData) {
    setIsPending(true);
    setError(null);
    const result = await createTask(formData);
    setIsPending(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    setOpen(false);
    setSelectedProjectId('');
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Nouvelle tâche
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Créer une tâche</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Titre</Label>
            <Input id="title" name="title" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" rows={3} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Statut</Label>
              <Select name="status" defaultValue="TODO">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TODO">À faire</SelectItem>
                  <SelectItem value="IN_PROGRESS">En cours</SelectItem>
                  <SelectItem value="IN_REVIEW">En revue</SelectItem>
                  <SelectItem value="DONE">Terminé</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priorité</Label>
              <Select name="priority" defaultValue="MEDIUM">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOW">Basse</SelectItem>
                  <SelectItem value="MEDIUM">Moyenne</SelectItem>
                  <SelectItem value="HIGH">Haute</SelectItem>
                  <SelectItem value="URGENT">Urgente</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="progress">Progression (%)</Label>
            <Input
              id="progress"
              name="progress"
              type="number"
              min={0}
              max={100}
              defaultValue={0}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="projectId">Projet</Label>
            <Select
              name="projectId"
              value={selectedProjectId}
              onValueChange={setSelectedProjectId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Aucun projet" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="taskTypeId">Type</Label>
            <Select name="taskTypeId">
              <SelectTrigger>
                <SelectValue placeholder="Aucun type" />
              </SelectTrigger>
              <SelectContent>
                {taskTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dueDate">Échéance</Label>
            <Input id="dueDate" name="dueDate" type="date" />
          </div>

          <div className="space-y-2">
            <Label>Assigner à</Label>
            {selectedProjectId && projectTeamMembers[selectedProjectId] && (
              <p className="text-xs text-muted-foreground">
                Limité aux membres de l'équipe assignée à ce projet.
              </p>
            )}
            <div className="border rounded-md p-3 space-y-2 max-h-32 overflow-y-auto">
              {eligibleUsers.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  Aucun membre disponible pour ce projet.
                </p>
              )}
              {eligibleUsers.map((user) => (
                <label key={user.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="assigneeIds" value={user.id} />
                  {user.name}
                </label>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? 'Création...' : 'Créer la tâche'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}