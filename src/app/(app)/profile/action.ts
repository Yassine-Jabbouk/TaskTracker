'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '../../../../auth';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

const profileSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères').optional(),
});

type ActionResult = {
  error?: string;
  success?: boolean;
};

export async function updateProfile(formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) throw new Error('Non autorisé');

  const parsed = profileSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    currentPassword: formData.get('currentPassword') || undefined,
    newPassword: formData.get('newPassword') || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { name, email, currentPassword, newPassword } = parsed.data;

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) {
    return { error: 'Utilisateur introuvable.' };
  }

  // Vérifie qu'aucun autre utilisateur n'utilise déjà cet email
  const existing = await prisma.user.findFirst({
    where: { email, NOT: { id: session.user.id } },
  });
  if (existing) {
    return { error: 'Un autre utilisateur utilise déjà cet email.' };
  }

  const updateData: { name: string; email: string; password?: string } = {
    name,
    email,
  };

  // Changement de mot de passe : exige le mot de passe actuel
  if (newPassword) {
    if (!currentPassword) {
      return { error: 'Veuillez saisir votre mot de passe actuel pour le changer.' };
    }

    const passwordsMatch = await bcrypt.compare(currentPassword, user.password);
    if (!passwordsMatch) {
      return { error: 'Mot de passe actuel incorrect.' };
    }

    updateData.password = await bcrypt.hash(newPassword, 10);
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: updateData,
  });

  revalidatePath('/profile');
  return { success: true };
}