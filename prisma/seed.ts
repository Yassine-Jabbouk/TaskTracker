import { PrismaClient, Role, ProjectStatus, TaskStatus, Priority } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Nettoyage (utile en dev pour re-seed proprement)
  await prisma.task.deleteMany();
  await prisma.taskType.deleteMany();
  await prisma.project.deleteMany();
  await prisma.team.deleteMany();
  await prisma.client.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  // --- Organisation ---
  const org = await prisma.organization.create({
    data: { name: 'Acme Corp' },
  });

  // --- Utilisateurs ---
  const admin = await prisma.user.create({
    data: {
      name: 'Admin',
      email: 'admin@acme.com',
      password: passwordHash,
      role: Role.ADMIN,
      organizationId: org.id,
    },
  });

  const manager = await prisma.user.create({
    data: {
      name: 'Manager',
      email: 'manager@acme.com',
      password: passwordHash,
      role: Role.PROJECT_MANAGER,
      organizationId: org.id,
    },
  });

  const userOne = await prisma.user.create({
    data: {
      name: 'Yassine User',
      email: 'yassine@acme.com',
      password: passwordHash,
      role: Role.USER,
      organizationId: org.id,
    },
  });

  const userTwo = await prisma.user.create({
    data: {
      name: 'Karim User',
      email: 'karim@acme.com',
      password: passwordHash,
      role: Role.USER,
      organizationId: org.id,
    },
  });

  // --- Clients ---
  const client1 = await prisma.client.create({
    data: {
      name: 'Client Alpha',
      email: 'contact@alpha.com',
      company: 'Alpha SARL',
      organizationId: org.id,
    },
  });

  const client2 = await prisma.client.create({
    data: {
      name: 'Client Beta',
      email: 'contact@beta.com',
      company: 'Beta SAS',
      organizationId: org.id,
    },
  });

  // --- Équipe ---
  const team = await prisma.team.create({
    data: {
      name: 'Équipe Développement',
      organizationId: org.id,
      leaderId: manager.id,
      members: {
        connect: [{ id: userOne.id }, { id: userTwo.id }],
      },
    },
  });

  // --- Type de tâche ---
  const taskTypeDev = await prisma.taskType.create({
    data: { name: 'Développement', organizationId: org.id },
  });

  const taskTypeBug = await prisma.taskType.create({
    data: { name: 'Bug', organizationId: org.id },
  });

  // --- Projets ---
  const project1 = await prisma.project.create({
    data: {
      name: 'Refonte site web',
      description: 'Refonte complète du site vitrine',
      status: ProjectStatus.IN_PROGRESS,
      startDate: new Date('2026-06-01'),
      endDate: new Date('2026-09-01'),
      organizationId: org.id,
      clientId: client1.id,
      members: { connect: [{ id: manager.id }, { id: userOne.id }] },
      teams: { connect: [{ id: team.id }] },
    },
  });

  const project2 = await prisma.project.create({
    data: {
      name: 'Application mobile',
      description: 'Application mobile de gestion interne',
      status: ProjectStatus.PLANNED,
      startDate: new Date('2026-08-01'),
      organizationId: org.id,
      clientId: client2.id,
      members: { connect: [{ id: manager.id }, { id: userTwo.id }] },
      teams: { connect: [{ id: team.id }] },
    },
  });

  // --- Tâches ---
  await prisma.task.create({
    data: {
      title: 'Créer la page d\'accueil',
      description: 'Développer la page d\'accueil responsive',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.HIGH,
      progress: 40,
      dueDate: new Date('2026-07-20'),
      projectId: project1.id,
      taskTypeId: taskTypeDev.id,
      assignees: { connect: [{ id: userOne.id }] },
    },
  });

  await prisma.task.create({
    data: {
      title: 'Corriger le bug de connexion',
      description: 'Les sessions expirent trop vite',
      status: TaskStatus.TODO,
      priority: Priority.URGENT,
      progress: 0,
      dueDate: new Date('2026-07-15'),
      projectId: project1.id,
      taskTypeId: taskTypeBug.id,
      assignees: { connect: [{ id: userOne.id }] },
    },
  });

  await prisma.task.create({
    data: {
      title: 'Spécifications techniques app mobile',
      description: 'Rédiger le cahier technique',
      status: TaskStatus.TODO,
      priority: Priority.MEDIUM,
      progress: 10,
      dueDate: new Date('2026-08-10'),
      projectId: project2.id,
      taskTypeId: taskTypeDev.id,
      assignees: { connect: [{ id: userTwo.id }] },
    },
  });

  console.log('✅ Seed terminé avec succès.');
  console.log('👤 Admin login: admin@acme.com / password123');
  console.log('👤 Manager login: manager@acme.com / password123');
  console.log('👤 User login: yassine@acme.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });