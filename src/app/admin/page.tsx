import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  FolderKanban,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { readDemoDb } from "@/lib/demo-store";
import {
  CLIENT_STATUS_META,
  formatMAD,
  isStaleLead,
  MEETING_TYPE_LABELS,
  PRIORITY_META,
  TASK_STATUS_META,
} from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AdminOverviewPage() {
  const db = readDemoDb();

  const signedClients = db.clients.filter((c) => c.status === "SIGNE_PAYE");
  const totalRevenue = signedClients.reduce((sum, c) => sum + c.dealAmount, 0);
  const pendingCommissions = db.commissions
    .filter((c) => c.status === "PENDING")
    .reduce((sum, c) => sum + c.amount, 0);
  const paidCommissions = db.commissions
    .filter((c) => c.status === "PAID")
    .reduce((sum, c) => sum + c.amount, 0);

  const staleLeads = db.clients.filter((c) =>
    isStaleLead(c, db.appointments)
  );

  const upcomingRdvs = db.appointments
    .filter((a) => !a.completed)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  const openTasks = db.tasks
    .filter((t) => t.status !== "TERMINE")
    .slice(0, 5);

  const userMap = new Map(db.users.map((u) => [u.id, u]));
  const clientMap = new Map(db.clients.map((c) => [c.id, c]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Tableau de bord Agence
          </h1>
          <p className="text-sm text-muted-foreground">
            Vue globale Presto Illico : chiffre d&apos;affaires, pipeline,
            tâches et commissions.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/tasks">
              <FolderKanban className="mr-2 h-4 w-4" />
              Kanban Tâches
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/admin/clients">
              <Users className="mr-2 h-4 w-4" />
              Gérer les Clients
            </Link>
          </Button>
        </div>
      </div>

      {/* Stale Lead Alert Banner */}
      {staleLeads.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold">
                Alerte Leads Inactifs ({staleLeads.length})
              </p>
              <p className="text-xs opacity-90">
                {staleLeads.map((l) => l.companyName).join(", ")} — en statut{" "}
                <strong>Intéressé</strong> depuis plus de 3 jours sans RDV fixé.
              </p>
            </div>
          </div>
          <Button asChild size="sm" variant="outline" className="shrink-0">
            <Link href="/admin/clients">Voir les leads</Link>
          </Button>
        </div>
      )}

      {/* Financial & Activity KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Chiffre d&apos;affaires signé
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-extrabold">{formatMAD(totalRevenue)}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {signedClients.length} clients signés / {db.clients.length} total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Commissions en attente
            </CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-extrabold">
              {formatMAD(pendingCommissions)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              À régler aux commerciaux
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Commissions payées
            </CardTitle>
            <Wallet className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-extrabold">
              {formatMAD(paidCommissions)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Historique versé
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Tâches actives &amp; RDV
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-extrabold">
              {openTasks.length} / {upcomingRdvs.length}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Tâches ouvertes • RDV à venir
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grid: Upcoming RDVs & Active Tasks */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Prochains RDV</CardTitle>
              <CardDescription>
                Réunions assignées aux Co-Fondateurs
              </CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/appointments">
                Tout voir <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingRdvs.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                Aucun RDV à venir.
              </p>
            ) : (
              upcomingRdvs.map((rdv) => {
                const client = clientMap.get(rdv.clientId);
                const admin = userMap.get(rdv.assignedAdminId);
                return (
                  <div
                    key={rdv.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-border p-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-semibold truncate">
                        {rdv.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {client?.companyName} •{" "}
                        {MEETING_TYPE_LABELS[rdv.meetingType]} • Assigné à{" "}
                        <span className="font-medium text-foreground">
                          {admin?.name}
                        </span>
                      </p>
                    </div>
                    <Badge variant="outline" className="shrink-0 text-xs">
                      <CalendarClock className="mr-1 h-3 w-3 text-primary" />
                      {new Date(rdv.date).toLocaleDateString("fr-FR", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </Badge>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Tâches en cours</CardTitle>
              <CardDescription>Production agence en priorité</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/tasks">
                Ouvrir Kanban <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {openTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                Toutes les tâches sont terminées !
              </p>
            ) : (
              openTasks.map((task) => {
                const client = clientMap.get(task.clientId);
                const assignee = task.assigneeId
                  ? userMap.get(task.assigneeId)
                  : null;
                return (
                  <div
                    key={task.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-border p-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-semibold truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {client?.companyName} •{" "}
                        {TASK_STATUS_META[task.status].label}
                        {assignee ? ` • ${assignee.name}` : ""}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={`shrink-0 text-[11px] ${PRIORITY_META[task.priority].badgeClass}`}
                    >
                      {PRIORITY_META[task.priority].label}
                    </Badge>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* Pipeline Status Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Répartition du Pipeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {(Object.keys(CLIENT_STATUS_META) as Array<keyof typeof CLIENT_STATUS_META>).map(
              (status) => {
                const count = db.clients.filter(
                  (c) => c.status === status
                ).length;
                return (
                  <div
                    key={status}
                    className="rounded-lg border border-border p-3 text-center"
                  >
                    <Badge
                      variant="outline"
                      className={`mb-2 text-[11px] ${CLIENT_STATUS_META[status].badgeClass}`}
                    >
                      {CLIENT_STATUS_META[status].label}
                    </Badge>
                    <p className="text-xl font-bold">{count}</p>
                  </div>
                );
              }
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

