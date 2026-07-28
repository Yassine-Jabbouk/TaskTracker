'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { updateTaskProgress } from '../tasks/actions';

export function TaskQuickUpdate({
  taskId,
  currentStatus,
  currentProgress,
}: {
  taskId: string;
  currentStatus: string;
  currentProgress: number;
}) {
  const [status, setStatus] = useState(currentStatus);
  const [progress, setProgress] = useState(currentProgress);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();

  const isDirty = status !== currentStatus || progress !== currentProgress;

  async function handleSave() {
    setIsPending(true);
    setError(null);
    const result = await updateTaskProgress(taskId, status, progress);
    setIsPending(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    router.refresh();
  }

  return (
    <div className="space-y-2 pt-2 border-t">
      <div className="flex items-center gap-3">
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="TODO">À faire</SelectItem>
            <SelectItem value="IN_PROGRESS">En cours</SelectItem>
            <SelectItem value="IN_REVIEW">En revue</SelectItem>
            <SelectItem value="DONE">Terminé</SelectItem>
          </SelectContent>
        </Select>

        <input
          type="range"
          min={0}
          max={100}
          value={progress}
          onChange={(e) => setProgress(Number(e.target.value))}
          className="flex-1"
        />
        <span className="text-sm w-10 text-right">{progress}%</span>

        {isDirty && (
          <Button size="sm" onClick={handleSave} disabled={isPending}>
            {isPending ? '...' : 'Enregistrer'}
          </Button>
        )}
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}