'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '../../../../auth';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const projectSchema = z
  .object({
    name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
    description: z.string().optional(),
    status: z.enum(['PLANNED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED']),
    clientId: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    memberIds: z.array(z.string()).optional(),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.endDate) return true;
      return new Date(data.startDate) <= new Date(data.endDate);
    },
    {
      message: 'La date de début doit être antérieure ou égale à la date de fin.',
      path: ['endDate'],
    }
  );

type ActionResult = {
  error?: string;
  success?: boolean;
};

function parseProjectFormData(formData: FormData) {
  return projectSchema.safeParse({
    name: formData.get('name'),
    description: formData.get('description'),
    status: formData.get('status'),
    clientId: formData.get('clientId') || undefined,
    startDate: formData.get('startDate') || undefined,
    endDate: formData.get('endDate') || undefined,
    memberIds: formData.getAll('memberIds') as string[],
  });
}

export async function createProject(formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  const parsed = parseProjectFormData(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { name, description, status, clientId, startDate, endDate, memberIds } =
    parsed.data;

  await prisma.project.create({
    data: {
      name,
      description,
      status,
      organizationId: session.user.organizationId,
      clientId: clientId || undefined,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      members: memberIds?.length
        ? { connect: memberIds.map((id) => ({ id })) }
        : undefined,
    },
  });

  revalidatePath('/projects');
  return { success: true };
}

export async function updateProject(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  const parsed = parseProjectFormData(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { name, description, status, clientId, startDate, endDate, memberIds } =
    parsed.data;

  await prisma.project.update({
    where: { id },
    data: {
      name,
      description,
      status,
      clientId: clientId || undefined,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      members: {
        set: memberIds?.length ? memberIds.map((id) => ({ id })) : [],
      },
    },
  });

  revalidatePath('/projects');
  revalidatePath(`/projects/${id}`);
  return { success: true };
}

export async function deleteProject(id: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  const tasksCount = await prisma.task.count({ where: { projectId: id } });
  if (tasksCount > 0) {
    return {
      error: `Impossible de supprimer : ${tasksCount} tâche(s) liée(s) à ce projet.`,
    };
  }

  await prisma.project.delete({ where: { id } });
  revalidatePath('/projects');
  return { success: true };
}

const PAGE_SIZE = 9;

export async function searchProjects(query: string, skip: number) {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  const organizationId = session.user.organizationId;

  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where: {
        organizationId,
        ...(query
          ? { name: { contains: query, mode: 'insensitive' } }
          : {}),
      },
      include: { client: true, tasks: true, members: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take: PAGE_SIZE,
    }),
    prisma.project.count({
      where: {
        organizationId,
        ...(query
          ? { name: { contains: query, mode: 'insensitive' } }
          : {}),
      },
    }),
  ]);

  return {
    projects,
    hasMore: skip + projects.length < total,
    total,
  };
}