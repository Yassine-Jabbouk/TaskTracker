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
import { updateTask, deleteTask } from '../actions';

type Project = { id: string; name: string };
type User = { id: string; name: string };
type TaskType = { id: string; name: string };
type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  progress: number;
  projectId: string | null;
  taskTypeId: string | null;
  dueDate: Date | null;
  assignees: { id: string }[];
};

export function TaskActionsMenu({
  task,
  projects,
  users,
  taskTypes,
  projectTeamMembers,
}: {
  task: Task;
  projects: Project[];
  users: User[];
  taskTypes: TaskType[];
  projectTeamMembers: Record<string, User[]>;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(task.projectId ?? '');
  const router = useRouter();

  const assigneeIdSet = new Set(task.assignees.map((a) => a.id));

  const eligibleUsers = useMemo(() => {
    if (selectedProjectId && projectTeamMembers[selectedProjectId]) {
      return projectTeamMembers[selectedProjectId];
    }
    return users;
  }, [selectedProjectId, projectTeamMembers, users]);

  async function handleUpdate(formData: FormData) {
    setIsPending(true);
    setError(null);
    const result = await updateTask(task.id, formData);
    setIsPending(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    setEditOpen(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm('Confirmer la suppression de cette tâche ?')) return;

    const result = await deleteTask(task.id);
    if (result?.error) {
      alert(result.error);
      return;
    }

    router.push('/tasks');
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
            <DialogTitle>Modifier la tâche</DialogTitle>
          </DialogHeader>
          <form action={handleUpdate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Titre</Label>
              <Input id="title" name="title" defaultValue={task.title} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                rows={3}
                defaultValue={task.description ?? ''}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="status">Statut</Label>
                <Select name="status" defaultValue={task.status}>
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
                <Select name="priority" defaultValue={task.priority}>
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
                defaultValue={task.progress}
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
              <Select name="taskTypeId" defaultValue={task.taskTypeId ?? undefined}>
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
              <Input
                id="dueDate"
                name="dueDate"
                type="date"
                defaultValue={formatDateInput(task.dueDate)}
              />
            </div>

            <div className="space-y-2">
              <Label>Assigner à</Label>
              {selectedProjectId && projectTeamMembers[selectedProjectId] && (
                <p className="text-xs text-muted-foreground">
                  Limité aux membres de l'équipe assignée à ce projet.
                </p>
              )}
              <div className="border rounded-md p-3 space-y-2 max-h-32 overflow-y-auto">
                {eligibleUsers.map((user) => (
                  <label key={user.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="assigneeIds"
                      value={user.id}
                      defaultChecked={assigneeIdSet.has(user.id)}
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