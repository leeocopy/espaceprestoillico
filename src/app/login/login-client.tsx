"use client";

import * as React from "react";
import Image from "next/image";
import { Lock, ShieldCheck, UserCheck, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { loginWithCredentials, quickDemoLogin } from "@/app/actions";
import type { SafeUser } from "@/lib/types";

export function LoginClient({ users }: { users: SafeUser[] }) {
  const [error, setError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const admins = users.filter((u) => u.role === "SUPER_ADMIN");
  const commercials = users.filter((u) => u.role === "COMMERCIAL");

  const handleSubmit = (formData: FormData) => {
    setError(null);
    startTransition(async () => {
      const res = await loginWithCredentials(formData);
      if (res?.error) setError(res.error);
    });
  };

  const handleQuickLogin = (userId: string) => {
    setError(null);
    startTransition(async () => {
      await quickDemoLogin(userId);
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Anthracite Brand Header (guarantees 15.2:1 WCAG contrast for official logo) */}
      <header className="relative z-10 flex h-20 items-center justify-between border-b border-presto-anthracite/80 bg-presto-anthracite px-6 text-presto-menthe">
        <div className="flex items-center gap-4">
          <Image
            src="/logo.png"
            alt="Presto Illico — Digital Agency"
            width={142}
            height={54}
            priority
            className="h-auto w-[142px] object-contain"
          />
          <span className="hidden sm:inline-block h-6 w-px bg-white/15" />
          <p className="hidden sm:block text-xs font-medium text-presto-menthe/80">
            Le digital augmenté par l&apos;IA · ERP &amp; CRM Interne
          </p>
        </div>
        <ThemeToggle />
      </header>

      {/* Subtle concentric arcs signature motif (Charte Graphique p.13) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="pointer-events-none fixed -bottom-24 -right-24 h-[420px] w-[420px] opacity-15 dark:opacity-20"
        fill="none"
      >
        <circle cx="400" cy="400" r="140" stroke="#B4E728" strokeWidth="14" />
        <circle cx="400" cy="400" r="210" stroke="#B4E728" strokeWidth="14" opacity="0.65" />
        <circle cx="400" cy="400" r="280" stroke="#B4E728" strokeWidth="14" opacity="0.35" />
      </svg>

      <main className="relative z-10 flex-1 flex items-center justify-center p-6 presto-dots">
        <div className="w-full max-w-5xl grid gap-6 lg:grid-cols-5">
          {/* Classic Login Form */}
          <Card className="lg:col-span-2 border-border shadow-md">
            <CardHeader>
              <div className="h-1 w-10 rounded-full bg-primary mb-2" />
              <CardTitle className="text-2xl font-extrabold tracking-tight">
                Connexion
              </CardTitle>
              <CardDescription>
                Accédez à votre espace interne Presto Illico ou testez en 1 clic
                via le mode démo.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form action={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="abdelghafour@prestoillico.com"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Mot de passe</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="••••••••••••"
                    required
                  />
                </div>
                {error && (
                  <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                    {error}
                  </p>
                )}
                <Button
                  type="submit"
                  className="w-full rounded-full font-bold uppercase tracking-wide text-xs h-10"
                  disabled={isPending}
                >
                  <Lock className="mr-2 h-3.5 w-3.5" />
                  {isPending ? "Connexion..." : "Se connecter"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* 1-Click Demo Role Cards */}
          <Card className="lg:col-span-3 border-border shadow-md">
            <CardHeader>
              <CardTitle className="text-xl font-extrabold flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-foreground dark:text-primary" />
                Accès Démo Rapide (1 clic)
              </CardTitle>
              <CardDescription>
                Testez les permissions RBAC : les Co-Fondateurs pilotent toute
                l&apos;agence, chaque Commercial ne voit que ses propres leads
                &amp; commissions.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
                  3 Co-Fondateurs — SUPER_ADMIN (Pass : PrestoAdmin2025!)
                </p>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {admins.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      disabled={isPending}
                      onClick={() => handleQuickLogin(u.id)}
                      className="group flex flex-col items-start rounded-xl border border-border bg-card p-3.5 text-left transition-all hover:border-primary hover:bg-accent/60"
                    >
                      <div className="flex w-full items-center justify-between">
                        <Badge className="rounded-full text-[10px] font-bold px-2 py-0">
                          ADMIN
                        </Badge>
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <p className="mt-2 text-sm font-bold">{u.name}</p>
                      <p className="text-[11px] text-muted-foreground truncate w-full">
                        {u.email}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
                  Commerciaux — COMMERCIAL (Pass : PrestoSales2025!)
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {commercials.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      disabled={isPending}
                      onClick={() => handleQuickLogin(u.id)}
                      className="group flex items-center justify-between rounded-xl border border-border bg-card p-3.5 text-left transition-all hover:border-primary hover:bg-accent/60"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <UserCheck className="h-4 w-4 text-foreground dark:text-primary shrink-0" />
                          <p className="text-sm font-bold truncate">{u.name}</p>
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {u.email} •{" "}
                          {u.commissionType === "PERCENTAGE"
                            ? `${u.commissionValue}% / deal`
                            : `${u.commissionValue} MAD fixe`}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform shrink-0 ml-2" />
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
