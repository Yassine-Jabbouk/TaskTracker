'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '../../../../auth';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const teamSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  leaderId: z.string().optional(),
  memberIds: z.array(z.string()).optional(),
});

type ActionResult = {
  error?: string;
  success?: boolean;
};

function parseTeamFormData(formData: FormData) {
  return teamSchema.safeParse({
    name: formData.get('name'),
    leaderId: formData.get('leaderId') || undefined,
    memberIds: formData.getAll('memberIds') as string[],
  });
}

export async function createTeam(formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  const parsed = parseTeamFormData(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { name, leaderId, memberIds } = parsed.data;

  await prisma.team.create({
    data: {
      name,
      organizationId: session.user.organizationId,
      leaderId: leaderId || undefined,
      members: memberIds?.length
        ? { connect: memberIds.map((id) => ({ id })) }
        : undefined,
    },
  });

  revalidatePath('/teams');
  return { success: true };
}

export async function updateTeam(id: string, formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  const parsed = parseTeamFormData(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { name, leaderId, memberIds } = parsed.data;

  await prisma.team.update({
    where: { id },
    data: {
      name,
      leaderId: leaderId || null,
      members: {
        set: memberIds?.length ? memberIds.map((id) => ({ id })) : [],
      },
    },
  });

  revalidatePath('/teams');
  return { success: true };
}

export async function deleteTeam(id: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  const projectsCount = await prisma.project.count({
    where: { teams: { some: { id } } },
  });
  if (projectsCount > 0) {
    return {
      error: `Impossible de supprimer : cette équipe est liée à ${projectsCount} projet(s).`,
    };
  }

  await prisma.team.delete({ where: { id } });
  revalidatePath('/teams');
  return { success: true };
}
const PAGE_SIZE = 9;

export async function searchTeams(query: string, skip: number) {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  const organizationId = session.user.organizationId;

  const where = {
    organizationId,
    ...(query ? { name: { contains: query, mode: 'insensitive' as const } } : {}),
  };

  const [teams, total] = await Promise.all([
    prisma.team.findMany({
      where,
      include: { leader: true, members: true, projects: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take: PAGE_SIZE,
    }),
    prisma.team.count({ where }),
  ]);

  return { teams, hasMore: skip + teams.length < total, total };
}