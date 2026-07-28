'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '../../../../auth';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const taskSchema = z
  .object({
    title: z.string().min(2, 'Le titre doit contenir au moins 2 caractères'),
    description: z.string().optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
    progress: z.coerce.number().min(0, 'La progression ne peut pas être négative').max(100, 'La progression ne peut pas dépasser 100%'),
    projectId: z.string().optional(),
    taskTypeId: z.string().optional(),
    dueDate: z.string().optional(),
    assigneeIds: z.array(z.string()).optional(),
  })
  .refine(
    (data) => {
      if (data.status === 'DONE') return data.progress === 100;
      return true;
    },
    {
      message: 'Une tâche "Terminée" doit avoir une progression de 100%.',
      path: ['progress'],
    }
  )
  .refine(
    (data) => {
      if (data.progress === 100) return data.status === 'DONE';
      return true;
    },
    {
      message: 'Une tâche à 100% de progression doit avoir le statut "Terminé".',
      path: ['status'],
    }
  );

type ActionResult = {
  error?: string;
  success?: boolean;
};

function parseTaskFormData(formData: FormData) {
  return taskSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    status: formData.get('status'),
    priority: formData.get('priority'),
    progress: formData.get('progress'),
    projectId: formData.get('projectId') || undefined,
    taskTypeId: formData.get('taskTypeId') || undefined,
    dueDate: formData.get('dueDate') || undefined,
    assigneeIds: formData.getAll('assigneeIds') as string[],
  });
}

async function validateDueDateAgainstProject(
  projectId: string | undefined,
  dueDate: string | undefined
): Promise<string | null> {
  if (!projectId || !dueDate) return null;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { endDate: true, name: true },
  });

  if (project?.endDate && new Date(dueDate) > new Date(project.endDate)) {
    return `L'échéance de la tâche ne peut pas dépasser la date de fin du projet "${project.name}" (${new Date(
      project.endDate
    ).toLocaleDateString('fr-FR')}).`;
  }

  return null;
}

// Une tâche ne peut être assignée qu'à des membres de l'équipe du projet
// (si le projet n'a aucune équipe assignée, pas de restriction)
async function validateAssigneesAgainstProjectTeam(
  projectId: string | undefined,
  assigneeIds: string[] | undefined
): Promise<string | null> {
  if (!projectId || !assigneeIds?.length) return null;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { teams: { include: { members: true } } },
  });

  if (!project || project.teams.length === 0) return null;

  const allowedIds = new Set(project.teams.flatMap((t) => t.members.map((m) => m.id)));
  const hasInvalid = assigneeIds.some((id) => !allowedIds.has(id));

  if (hasInvalid) {
    return "Vous ne pouvez assigner que des membres de l'équipe rattachée à ce projet.";
  }

  return null;
}

export async function createTask(formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  const parsed = parseTaskFormData(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { title, description, status, priority, progress, projectId, taskTypeId, dueDate, assigneeIds } =
    parsed.data;

  const dateError = await validateDueDateAgainstProject(projectId, dueDate);
  if (dateError) return { error: dateError };

  const teamError = await validateAssigneesAgainstProjectTeam(projectId, assigneeIds);
  if (teamError) return { error: teamError };

  await prisma.task.create({
    data: {
      title,
      description,
      status,
      priority,
      progress,
      projectId: projectId || undefined,
      taskTypeId: taskTypeId || undefined,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      assignees: assigneeIds?.length
        ? { connect: assigneeIds.map((id) => ({ id })) }
        : undefined,
    },
  });

  revalidatePath('/tasks');
  revalidatePath('/dashboard');
  if (projectId) revalidatePath(`/projects/${projectId}`);
  return { success: true };
}

export async function updateTask(id: string, formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  const parsed = parseTaskFormData(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { title, description, status, priority, progress, projectId, taskTypeId, dueDate, assigneeIds } =
    parsed.data;

  const dateError = await validateDueDateAgainstProject(projectId, dueDate);
  if (dateError) return { error: dateError };

  const teamError = await validateAssigneesAgainstProjectTeam(projectId, assigneeIds);
  if (teamError) return { error: teamError };

  await prisma.task.update({
    where: { id },
    data: {
      title,
      description,
      status,
      priority,
      progress,
      projectId: projectId || undefined,
      taskTypeId: taskTypeId || undefined,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      assignees: {
        set: assigneeIds?.length ? assigneeIds.map((id) => ({ id })) : [],
      },
    },
  });

  revalidatePath('/tasks');
  revalidatePath('/dashboard');
  revalidatePath(`/tasks/${id}`);
  if (projectId) revalidatePath(`/projects/${projectId}`);
  return { success: true };
}

export async function deleteTask(id: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  await prisma.task.delete({ where: { id } });

  revalidatePath('/tasks');
  revalidatePath('/dashboard');
  return { success: true };
}

export async function updateTaskProgress(
  id: string,
  status: string,
  progress: number
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  if (status === 'DONE' && progress !== 100) {
    return { error: 'Une tâche "Terminée" doit avoir une progression de 100%.' };
  }
  if (progress === 100 && status !== 'DONE') {
    return { error: 'Une tâche à 100% de progression doit avoir le statut "Terminé".' };
  }

  await prisma.task.update({
    where: { id },
    data: { status: status as any, progress },
  });

  revalidatePath('/my-assignments');
  revalidatePath('/tasks');
  revalidatePath('/dashboard');
  return { success: true };
}

const PAGE_SIZE = 10;

export async function searchTasks(
  query: string,
  status: string | undefined,
  skip: number
) {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  const organizationId = session.user.organizationId;

  const where = {
    project: { organizationId },
    ...(status ? { status: status as any } : {}),
    ...(query ? { title: { contains: query, mode: 'insensitive' as const } } : {}),
  };

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      include: { project: true, assignees: true, taskType: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take: PAGE_SIZE,
    }),
    prisma.task.count({ where }),
  ]);

  return { tasks, hasMore: skip + tasks.length < total, total };
}