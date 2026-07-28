'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '../../../../auth';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

const userSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  role: z.enum(['ADMIN', 'PROJECT_MANAGER', 'TEAM_LEADER', 'USER', 'VIEWER']),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères').optional(),
});

type ActionResult = {
  error?: string;
  success?: boolean;
};

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');
  if (session.user.role !== 'ADMIN') {
    return { error: 'Seul un administrateur peut gérer les utilisateurs.' };
  }
  return null;
}

export async function createUser(formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');
  if (session.user.role !== 'ADMIN') {
    return { error: 'Seul un administrateur peut créer un utilisateur.' };
  }

  const parsed = userSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    role: formData.get('role'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { name, email, role, password } = parsed.data;

  if (!password) {
    return { error: 'Le mot de passe est requis à la création.' };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: 'Un utilisateur avec cet email existe déjà.' };
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      name,
      email,
      role,
      password: hashedPassword,
      organizationId: session.user.organizationId,
    },
  });

  revalidatePath('/users');
  return { success: true };
}

export async function updateUser(id: string, formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');
  if (session.user.role !== 'ADMIN') {
    return { error: 'Seul un administrateur peut modifier un utilisateur.' };
  }

  const parsed = userSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    role: formData.get('role'),
    password: formData.get('password') || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { name, email, role, password } = parsed.data;

  const existing = await prisma.user.findFirst({
    where: { email, NOT: { id } },
  });
  if (existing) {
    return { error: 'Un autre utilisateur utilise déjà cet email.' };
  }

  await prisma.user.update({
    where: { id },
    data: {
      name,
      email,
      role,
      ...(password ? { password: await bcrypt.hash(password, 10) } : {}),
    },
  });

  revalidatePath('/users');
  return { success: true };
}

export async function deleteUser(id: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');
  if (session.user.role !== 'ADMIN') {
    return { error: 'Seul un administrateur peut supprimer un utilisateur.' };
  }

  if (id === session.user.id) {
    return { error: 'Vous ne pouvez pas supprimer votre propre compte.' };
  }

  await prisma.user.delete({ where: { id } });
  revalidatePath('/users');
  return { success: true };
}

const PAGE_SIZE = 10;

export async function searchUsers(query: string, skip: number) {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');
  if (session.user.role !== 'ADMIN') {
    throw new Error('Non autorisé');
  }

  const organizationId = session.user.organizationId;

  const where = {
    organizationId,
    ...(query
      ? {
          OR: [
            { name: { contains: query, mode: 'insensitive' as const } },
            { email: { contains: query, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: 'asc' },
      skip,
      take: PAGE_SIZE,
    }),
    prisma.user.count({ where }),
  ]);

  return { users, hasMore: skip + users.length < total, total };
}