"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  CalendarClock,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  RotateCcw,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { NotificationBell } from "@/components/notification-bell";
import {
  logoutAction,
  quickDemoLogin,
  resetDemoDataAction,
} from "@/app/actions";
import type { NotificationRecord, SafeUser } from "@/lib/types";

interface NavItem {
  href: string;
  label: string;
  icon: "dashboard" | "clients" | "tasks" | "appointments" | "commissions";
}

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Vue d'ensemble", icon: "dashboard" },
  { href: "/admin/clients", label: "Clients & Projets", icon: "clients" },
  { href: "/admin/tasks", label: "Tâches (Kanban)", icon: "tasks" },
  { href: "/admin/appointments", label: "Agenda RDV", icon: "appointments" },
  { href: "/admin/commissions", label: "Commissions & Équipe", icon: "commissions" },
];

const COMMERCIAL_NAV: NavItem[] = [
  { href: "/commercial", label: "Mes Prospects & Pipeline", icon: "clients" },
  { href: "/commercial/appointments", label: "Mes RDV", icon: "appointments" },
  { href: "/commercial/commissions", label: "Mon Portefeuille", icon: "commissions" },
];

function NavIcon({ name }: { name: NavItem["icon"] }) {
  switch (name) {
    case "dashboard":
      return <LayoutDashboard className="h-4 w-4" />;
    case "clients":
      return <Users className="h-4 w-4" />;
    case "tasks":
      return <FolderKanban className="h-4 w-4" />;
    case "appointments":
      return <CalendarClock className="h-4 w-4" />;
    case "commissions":
      return <Wallet className="h-4 w-4" />;
  }
}

export function AppShell({
  user,
  allUsers,
  notifications,
  children,
}: {
  user: SafeUser;
  allUsers: SafeUser[];
  notifications: NotificationRecord[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();

  const navItems = user.role === "SUPER_ADMIN" ? ADMIN_NAV : COMMERCIAL_NAV;

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSwitchUser = (userId: string) => {
    startTransition(async () => {
      await quickDemoLogin(userId);
    });
  };

  const handleResetDemo = () => {
    startTransition(async () => {
      await resetDemoDataAction();
    });
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
      <div className="flex h-20 items-center justify-between border-b border-sidebar-border px-5">
        <Link
          href={user.role === "SUPER_ADMIN" ? "/admin" : "/commercial"}
          className="flex flex-col gap-1"
        >
          <Image
            src="/logo.png"
            alt="Presto Illico — Digital Agency"
            width={136}
            height={52}
            priority
            className="h-auto w-[136px] object-contain"
          />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-presto-vert">
            {user.role === "SUPER_ADMIN"
              ? "Espace Co-Fondateurs"
              : "Portail Commercial"}
          </span>
        </Link>
        <button
          type="button"
          className="lg:hidden text-sidebar-foreground/70 hover:text-sidebar-foreground"
          onClick={() => setMobileOpen(false)}
          aria-label="Fermer le menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
        {navItems.map((item) => {
          const active =
            item.href === "/admin" || item.href === "/commercial"
              ? pathname === item.href
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              )}
            >
              <NavIcon name={item.icon} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3 space-y-2">
        <div className="rounded-xl bg-sidebar-accent/80 p-3 border border-sidebar-border">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-extrabold text-primary-foreground">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-sidebar-foreground">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-presto-vert">
                {user.role === "SUPER_ADMIN" ? "Super Admin" : "Commercial"}
              </p>
            </div>
          </div>
        </div>

        <form action={logoutAction}>
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="w-full justify-start rounded-full text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Déconnexion
          </Button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw]">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-card/90 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <Badge
              variant="outline"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border-primary/40 bg-accent px-3 py-1 text-accent-foreground font-semibold"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Mode Démo Actif
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Demo Account Switcher */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isPending}
                  className="gap-1.5 rounded-full text-xs font-semibold"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Changer de compte</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                  Co-Fondateurs (SUPER_ADMIN)
                </DropdownMenuLabel>
                {allUsers
                  .filter((u) => u.role === "SUPER_ADMIN")
                  .map((u) => (
                    <DropdownMenuItem
                      key={u.id}
                      onClick={() => handleSwitchUser(u.id)}
                      className="flex items-center justify-between cursor-pointer"
                    >
                      <span className="text-xs font-medium">{u.name}</span>
                      {u.id === user.id && (
                        <Badge className="text-[10px] px-1.5 py-0">Actif</Badge>
                      )}
                    </DropdownMenuItem>
                  ))}
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                  Commerciaux (COMMERCIAL)
                </DropdownMenuLabel>
                {allUsers
                  .filter((u) => u.role === "COMMERCIAL")
                  .map((u) => (
                    <DropdownMenuItem
                      key={u.id}
                      onClick={() => handleSwitchUser(u.id)}
                      className="flex items-center justify-between cursor-pointer"
                    >
                      <span className="text-xs font-medium">{u.name}</span>
                      {u.id === user.id && (
                        <Badge className="text-[10px] px-1.5 py-0">Actif</Badge>
                      )}
                    </DropdownMenuItem>
                  ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleResetDemo}
                  className="text-xs text-destructive focus:text-destructive cursor-pointer"
                >
                  <RotateCcw className="mr-2 h-3.5 w-3.5" />
                  Réinitialiser les données démo
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <NotificationBell notifications={notifications} />
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
