# TaskTracker

Application web de gestion de projets, tâches, équipes, utilisateurs et clients — développée dans le cadre d'un stage de 2 mois.

## Stack technique

- **Frontend** : Next.js 15 (App Router), React, TypeScript, Tailwind CSS, shadcn/ui (Radix)
- **Backend** : Next.js Server Actions
- **Base de données** : PostgreSQL + Prisma ORM
- **Authentification** : Auth.js v5 (Credentials + bcrypt)
- **Validation** : Zod

## Prérequis

- Node.js 20+
- Docker Desktop (pour PostgreSQL)
- npm

## Installation

### 1. Cloner le projet et installer les dépendances

```bash
npm install
```

### 2. Configurer les variables d'environnement

Copier `.env.example` vers `.env` et ajuster si nécessaire :

```bash
cp .env.example .env
```

Générer un secret pour l'authentification :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Coller le résultat dans `AUTH_SECRET` du fichier `.env`.

### 3. Démarrer PostgreSQL

```bash
docker compose up -d
```

### 4. Appliquer les migrations et générer le client Prisma

```bash
npx prisma migrate dev
npx prisma generate
```

### 5. Peupler la base avec des données de démonstration

```bash
npx prisma db seed
```

### 6. Lancer l'application

```bash
npm run dev
```

L'application est accessible sur [http://localhost:3000](http://localhost:3000).

## Comptes de démonstration

| Rôle | Email | Mot de passe |
|---|---|---|
| Administrateur | admin@acme.com | password123 |
| Chef de projet | manager@acme.com | password123 |


## Structure du projet
tasktracker/
├── auth.ts # Configuration Auth.js (logique de connexion)
├── auth.config.ts # Configuration Auth.js (edge-compatible)
├── middleware.ts # Protection des routes
├── docker-compose.yml # PostgreSQL en local
├── prisma/
│ ├── schema.prisma # Modèle de données
│ └── seed.ts # Données de démonstration
└── src/
├── lib/
│ ├── prisma.ts # Client Prisma singleton
│ ├── permission.ts # Système de permissions par rôle
│ └── auth-actions.ts # Server Actions liées à l'auth
└── app/
├── authentification/ # Page de connexion
└── (app)/ # Routes protégées (avec sidebar/topbar)
├── dashboard/
├── projects/
├── tasks/
├── my-assignments/
├── users/
├── teams/
├── clients/
└── profile/


## Rôles et permissions

| Rôle | Accès |
|---|---|
| **ADMIN** | Accès complet : utilisateurs, clients, équipes, projets, tâches, dashboard |
| **PROJECT_MANAGER** | Gestion des projets, tâches, équipes et clients (pas d'accès aux utilisateurs) |
| **TEAM_LEADER** | Lecture projets/équipes, mise à jour des tâches assignées |
| **USER** | Dashboard personnel, mes affectations, mise à jour de ses tâches, profil |
| **VIEWER** | Lecture seule (projets, tâches, équipes, clients) |

La logique de permissions est centralisée dans `src/lib/permission.ts` et appliquée à la fois côté serveur (protection des pages et actions) et côté interface (affichage conditionnel de la navigation et des boutons).

## Fonctionnalités principales

- Authentification email/mot de passe avec sessions sécurisées
- Contrôle d'accès basé sur les rôles (RBAC)
- CRUD complet : projets, tâches, utilisateurs, équipes, clients
- Assignation de tâches à plusieurs utilisateurs
- Vue personnelle "Mes affectations" avec mise à jour rapide du statut/progression
- Dashboard avec statistiques calculées en temps réel
- Recherche et pagination ("Charger plus") sur toutes les listes
- Navigation responsive (menu latéral desktop, menu coulissant mobile)
- Validations métier : cohérence des dates de projet, cohérence statut/progression des tâches, échéance de tâche ≤ fin de projet

## Limites connues du MVP

- Mono-organisation : pas de gestion multi-tenant (une seule organisation par instance)
- Pas de notifications en temps réel
- Pas de pièces jointes/documents liés aux projets (fonctionnalité optionnelle non implémentée)
- Les rôles TEAM_LEADER et VIEWER sont fonctionnels mais non peuplés dans le seed de démonstration

## Commandes utiles

```bash
npx prisma studio      # Interface visuelle de la base de données
npx prisma db seed      # Réinitialiser les données de démonstration
npm run build           # Build de production
```