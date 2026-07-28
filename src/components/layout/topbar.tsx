'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { LogOut, Menu, LayoutDashboard } from 'lucide-react';
import { NavLinks } from './sidebar';
import { logoutAction } from '@/lib/auth-actions';

export function Topbar({
  userName,
  userRole,
}: {
  userName: string;
  userRole: string;
}) {
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <header className="flex h-16 items-center justify-between border-b bg-background px-4 md:px-6">
      <div className="flex items-center gap-2">
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="w-64 p-0 bg-primary border-none [&>button]:text-white [&>button]:opacity-70"
          >
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:20px_20px] pointer-events-none" />
            <SheetHeader className="relative h-16 flex flex-row items-center gap-2.5 justify-start border-b border-white/10 px-6 space-y-0">
              <div className="rounded-lg bg-white/15 p-1.5">
                <LayoutDashboard className="h-4 w-4 text-white" />
              </div>
              <SheetTitle className="text-white">TaskTracker</SheetTitle>
            </SheetHeader>
            <NavLinks role={userRole} onNavigate={() => setSheetOpen(false)} />
          </SheetContent>
        </Sheet>
        <span className="md:hidden font-semibold tracking-tight">TaskTracker</span>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium">{userName}</p>
          <p className="text-xs text-muted-foreground">{userRole}</p>
        </div>
        <form action={logoutAction}>
          <Button variant="ghost" size="icon" type="submit">
            <LogOut className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </header>
  );
}