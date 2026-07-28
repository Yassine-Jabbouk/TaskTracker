'use client';

import { useActionState } from 'react';
import { authenticate } from './actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LayoutDashboard, CheckCircle2 } from 'lucide-react';

export default function AuthenticationPage() {
  const [errorMessage, formAction, isPending] = useActionState(
    authenticate,
    undefined
  );

  return (
    <div className="min-h-screen flex">
      {/* Panneau gauche — visible desktop uniquement */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:24px_24px]" />

        <div className="relative z-10 max-w-md">
          <div className="flex items-center gap-3 mb-10">
            <div className="rounded-xl bg-white/15 p-2.5">
              <LayoutDashboard className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-semibold text-white tracking-tight">
              TaskTracker
            </span>
          </div>

          <h1 className="text-3xl font-semibold text-white leading-tight mb-4">
            Pilotez vos projets, sans perdre le fil.
          </h1>
          <p className="text-white/70 text-sm mb-12">
            Projets, tâches, équipes et clients — centralisés dans un seul espace de travail.
          </p>

          {/* Mini illustration : cartes flottantes façon kanban */}
          <div className="relative h-52">
            <div
              className="animate-float absolute top-0 left-0 w-52 rounded-xl bg-white shadow-xl p-4 space-y-2"
              style={{ animationDelay: '0s', ['--float-rotate' as string]: '-4deg' } as React.CSSProperties}
            >
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-amber-500" />
                <div className="h-2 w-20 rounded-full bg-slate-200" />
              </div>
              <div className="h-2 w-32 rounded-full bg-slate-100" />
              <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full w-2/3 rounded-full bg-amber-500" />
              </div>
            </div>

            <div
              className="animate-float absolute top-16 left-24 w-52 rounded-xl bg-white shadow-xl p-4 space-y-2"
              style={{ animationDelay: '1.2s', ['--float-rotate' as string]: '3deg' } as React.CSSProperties}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                <div className="h-2 w-24 rounded-full bg-slate-200" />
              </div>
              <div className="h-2 w-20 rounded-full bg-slate-100" />
              <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full w-full rounded-full bg-emerald-500" />
              </div>
            </div>

            <div
              className="animate-float absolute top-8 left-48 w-44 rounded-xl bg-white shadow-xl p-4 space-y-2"
              style={{ animationDelay: '2.4s', ['--float-rotate' as string]: '-2deg' } as React.CSSProperties}
            >
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-blue-500" />
                <div className="h-2 w-16 rounded-full bg-slate-200" />
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full w-1/3 rounded-full bg-blue-500" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Panneau droit — formulaire */}
      <div className="flex-1 flex items-center justify-center p-6 bg-background">
        <div className="w-full max-w-sm animate-in fade-in slide-in-from-bottom-2 duration-500">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="rounded-lg bg-primary p-2">
              <LayoutDashboard className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold tracking-tight">TaskTracker</span>
          </div>

          <h2 className="text-2xl font-semibold mb-1">Bon retour</h2>
          <p className="text-muted-foreground text-sm mb-8">
            Connectez-vous à votre espace de travail
          </p>

          <form action={formAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="admin@acme.com"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <Input id="password" name="password" type="password" required />
            </div>

            {errorMessage && (
              <p className="text-sm text-destructive animate-in fade-in slide-in-from-top-1">
                {errorMessage}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? 'Connexion...' : 'Se connecter'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}