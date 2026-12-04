"use client";

import * as React from "react";
import {
  CalendarClock,
  CheckCircle2,
  Circle,
  MapPin,
  Phone,
  Plus,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  createAppointmentAction,
  toggleAppointmentCompleteAction,
} from "@/app/actions";
import {
  MEETING_TYPE_LABELS,
  type AppointmentRecord,
  type ClientRecord,
  type MeetingType,
  type SafeUser,
} from "@/lib/types";

function MeetingIcon({ type }: { type: MeetingType }) {
  if (type === "MEET") return <Video className="h-4 w-4 text-blue-500" />;
  if (type === "IN_PERSON") return <MapPin className="h-4 w-4 text-primary" />;
  return <Phone className="h-4 w-4 text-emerald-500" />;
}

export function AdminAppointmentsClient({
  appointments,
  clients,
  admins,
}: {
  appointments: AppointmentRecord[];
  clients: ClientRecord[];
  admins: SafeUser[];
}) {
  const [adminFilter, setAdminFilter] = React.useState<string>("ALL");
  const [open, setOpen] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();

  const clientMap = new Map(clients.map((c) => [c.id, c]));
  const adminMap = new Map(admins.map((a) => [a.id, a]));

  const filtered = appointments
    .filter((a) => adminFilter === "ALL" || a.assignedAdminId === adminFilter)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const upcoming = filtered.filter((a) => !a.completed);
  const completed = filtered.filter((a) => a.completed);

  const handleCreate = (formData: FormData) => {
    startTransition(async () => {
      const res = await createAppointmentAction(formData);
      if (res?.ok) setOpen(false);
    });
  };

  const handleToggle = (id: string) => {
    startTransition(async () => {
      await toggleAppointmentCompleteAction(id);
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Agenda RDV</h1>
          <p className="text-sm text-muted-foreground">
            Tous les rendez-vous clients répartis entre les 3 Co-Fondateurs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Select value={adminFilter} onValueChange={setAdminFilter}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filtrer Co-Fondateur" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tous les Co-Fondateurs</SelectItem>
              {admins.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="font-semibold">
                <Plus className="mr-2 h-4 w-4" />
                Planifier RDV
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Planifier un Rendez-vous</DialogTitle>
                <DialogDescription>
                  Assignez un Co-Fondateur : une notification sera envoyée
                  automatiquement.
                </DialogDescription>
              </DialogHeader>
              <form action={handleCreate} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="rdv-title">Objet du RDV *</Label>
                  <Input
                    id="rdv-title"
                    name="title"
                    placeholder="Ex: Présentation devis & maquette"
                    required
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="rdv-client">Client *</Label>
                    <select
                      id="rdv-client"
                      name="clientId"
                      required
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                    >
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.companyName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="rdv-admin">Co-Fondateur assigné *</Label>
                    <select
                      id="rdv-admin"
                      name="assignedAdminId"
                      required
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                    >
                      {admins.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="rdv-date">Date &amp; Heure *</Label>
                    <Input
                      id="rdv-date"
                      name="date"
                      type="datetime-local"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="rdv-type">Type de RDV</Label>
                    <select
                      id="rdv-type"
                      name="meetingType"
                      defaultValue="MEET"
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                    >
                      <option value="CALL">Appel Téléphonique</option>
                      <option value="MEET">Google Meet</option>
                      <option value="IN_PERSON">Visite sur place</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rdv-notes">Notes</Label>
                  <Textarea id="rdv-notes" name="notes" rows={2} />
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isPending}>
                    {isPending ? "Planification..." : "Confirmer le RDV"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Upcoming RDVs */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            À venir ({upcoming.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              Aucun rendez-vous à venir.
            </p>
          ) : (
            upcoming.map((rdv) => {
              const client = clientMap.get(rdv.clientId);
              const admin = adminMap.get(rdv.assignedAdminId);
              return (
                <div
                  key={rdv.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                      <MeetingIcon type={rdv.meetingType} />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold">{rdv.title}</p>
                      <p className="text-xs text-muted-foreground">
                        <strong>{client?.companyName}</strong> •{" "}
                        {MEETING_TYPE_LABELS[rdv.meetingType]} • Assigné à{" "}
                        <span className="font-semibold text-foreground">
                          {admin?.name}
                        </span>
                      </p>
                      {rdv.notes && (
                        <p className="text-xs text-muted-foreground">
                          {rdv.notes}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <Badge variant="outline" className="text-xs">
                      <CalendarClock className="mr-1.5 h-3.5 w-3.5 text-primary" />
                      {new Date(rdv.date).toLocaleString("fr-FR", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isPending}
                      onClick={() => handleToggle(rdv.id)}
                    >
                      <Circle className="mr-1.5 h-3.5 w-3.5" />
                      Terminer
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Completed RDVs */}
      {completed.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base text-muted-foreground">
              Terminés ({completed.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {completed.map((rdv) => {
              const client = clientMap.get(rdv.clientId);
              const admin = adminMap.get(rdv.assignedAdminId);
              return (
                <div
                  key={rdv.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3 opacity-80"
                >
                  <div>
                    <p className="text-sm font-medium line-through">
                      {rdv.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {client?.companyName} • {admin?.name}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={isPending}
                    onClick={() => handleToggle(rdv.id)}
                  >
                    <CheckCircle2 className="mr-1.5 h-4 w-4 text-emerald-600" />
                    Fait
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

