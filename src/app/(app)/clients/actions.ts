'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '../../../../auth';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const clientSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  phone: z.string().optional(),
  company: z.string().optional(),
});

type ActionResult = {
  error?: string;
  success?: boolean;
};

function parseClientFormData(formData: FormData) {
  return clientSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone') || undefined,
    company: formData.get('company') || undefined,
  });
}

export async function createClient(formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  const parsed = parseClientFormData(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { name, email, phone, company } = parsed.data;

  await prisma.client.create({
    data: {
      name,
      email,
      phone,
      company,
      organizationId: session.user.organizationId,
    },
  });

  revalidatePath('/clients');
  return { success: true };
}

export async function updateClient(id: string, formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  const parsed = parseClientFormData(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { name, email, phone, company } = parsed.data;

  await prisma.client.update({
    where: { id },
    data: { name, email, phone, company },
  });

  revalidatePath('/clients');
  return { success: true };
}

export async function deleteClient(id: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  const projectsCount = await prisma.project.count({ where: { clientId: id } });
  if (projectsCount > 0) {
    return {
      error: `Impossible de supprimer : ${projectsCount} projet(s) associé(s) à ce client.`,
    };
  }

  await prisma.client.delete({ where: { id } });
  revalidatePath('/clients');
  return { success: true };
}
const PAGE_SIZE = 9;

export async function searchClients(query: string, skip: number) {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  const organizationId = session.user.organizationId;

  const where = {
    organizationId,
    ...(query
      ? {
          OR: [
            { name: { contains: query, mode: 'insensitive' as const } },
            { email: { contains: query, mode: 'insensitive' as const } },
            { company: { contains: query, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const [clients, total] = await Promise.all([
    prisma.client.findMany({
      where,
      include: { projects: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take: PAGE_SIZE,
    }),
    prisma.client.count({ where }),
  ]);

  return { clients, hasMore: skip + clients.length < total, total };
}