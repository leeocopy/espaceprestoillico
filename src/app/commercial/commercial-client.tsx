"use client";

import * as React from "react";
import {
  AlertTriangle,
  CalendarPlus,
  Clock,
  MessageCircle,
  Plus,
  Users,
  Wallet,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  createAppointmentAction,
  createClientAction,
  updateClientStatusAction,
} from "@/app/actions";
import {
  CLIENT_STATUS_META,
  formatMAD,
  getWhatsAppUrl,
  isStaleLead,
  type AppointmentRecord,
  type ClientRecord,
  type ClientStatus,
  type CommissionRecord,
  type SafeUser,
} from "@/lib/types";

const COMMERCIAL_EDITABLE_STATUSES: ClientStatus[] = [
  "PROSPECT",
  "INTERESSE",
  "RDV_FIXE",
  "DEVIS_ENVOYE",
  "REFUSE",
];

export function CommercialDashboardClient({
  user,
  clients,
  appointments,
  commissions,
  admins,
}: {
  user: SafeUser;
  clients: ClientRecord[];
  appointments: AppointmentRecord[];
  commissions: CommissionRecord[];
  admins: SafeUser[];
}) {
  const [leadOpen, setLeadOpen] = React.useState(false);
  const [rdvOpen, setRdvOpen] = React.useState(false);
  const [rdvClientId, setRdvClientId] = React.useState<string>(
    clients[0]?.id || ""
  );
  const [isPending, startTransition] = React.useTransition();

  const staleLeads = clients.filter((c) => isStaleLead(c, appointments));
  const pendingCommission = commissions
    .filter((c) => c.status === "PENDING")
    .reduce((sum, c) => sum + c.amount, 0);
  const paidCommission = commissions
    .filter((c) => c.status === "PAID")
    .reduce((sum, c) => sum + c.amount, 0);

  const handleAddLead = (formData: FormData) => {
    startTransition(async () => {
      const res = await createClientAction(formData);
      if (res?.ok) setLeadOpen(false);
    });
  };

  const handleBookRdv = (formData: FormData) => {
    startTransition(async () => {
      const res = await createAppointmentAction(formData);
      if (res?.ok) setRdvOpen(false);
    });
  };

  const handleStatusChange = (clientId: string, status: ClientStatus) => {
    startTransition(async () => {
      await updateClientStatusAction({ clientId, status });
    });
  };

  const openRdvForClient = (clientId: string) => {
    setRdvClientId(clientId);
    setRdvOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Bonjour, {user.name.split(" ")[0]}
          </h1>
          <p className="text-sm text-muted-foreground">
            Votre espace commercial isolé — vos prospects, vos RDV et vos
            commissions (
            {user.commissionType === "PERCENTAGE"
              ? `${user.commissionValue}% par deal signé`
              : `${formatMAD(user.commissionValue)} fixe par deal signé`}
            ).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Dialog open={leadOpen} onOpenChange={setLeadOpen}>
            <DialogTrigger asChild>
              <Button className="font-semibold">
                <Plus className="mr-2 h-4 w-4" />
                Ajouter un Prospect
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Nouveau Prospect</DialogTitle>
                <DialogDescription>
                  Ce prospect sera automatiquement rattaché à votre compte.
                </DialogDescription>
              </DialogHeader>
              <form action={handleAddLead} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="c-company">Entreprise *</Label>
                    <Input id="c-company" name="companyName" required />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="c-contact">Personne de contact</Label>
                    <Input id="c-contact" name="contactName" />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="c-phone">Téléphone *</Label>
                    <Input
                      id="c-phone"
                      name="phone"
                      placeholder="+2126..."
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="c-city">Ville</Label>
                    <Input id="c-city" name="city" placeholder="Casablanca" />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="c-service">Service souhaité</Label>
                    <Input
                      id="c-service"
                      name="serviceNeeded"
                      placeholder="Site Vitrine / E-commerce"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="c-budget">Budget estimé (MAD)</Label>
                    <Input
                      id="c-budget"
                      name="dealAmount"
                      type="number"
                      defaultValue={10000}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="c-notes">Notes</Label>
                  <Textarea id="c-notes" name="notes" rows={2} />
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isPending}>
                    {isPending ? "Enregistrement..." : "Ajouter le prospect"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={rdvOpen} onOpenChange={setRdvOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" disabled={clients.length === 0}>
                <CalendarPlus className="mr-2 h-4 w-4 text-primary" />
                Fixer un RDV
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Planifier un RDV avec un Co-Fondateur</DialogTitle>
                <DialogDescription>
                  Choisissez quel Co-Fondateur prendra l&apos;appel ou la
                  réunion. Il sera notifié immédiatement.
                </DialogDescription>
              </DialogHeader>
              <form action={handleBookRdv} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="crdv-title">Objet du RDV *</Label>
                  <Input
                    id="crdv-title"
                    name="title"
                    placeholder="Ex: Appel découverte + présentation offre"
                    required
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="crdv-client">Mon Prospect *</Label>
                    <select
                      id="crdv-client"
                      name="clientId"
                      value={rdvClientId}
                      onChange={(e) => setRdvClientId(e.target.value)}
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
                    <Label htmlFor="crdv-admin">Co-Fondateur assigné *</Label>
                    <select
                      id="crdv-admin"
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
                    <Label htmlFor="crdv-date">Date &amp; Heure *</Label>
                    <Input
                      id="crdv-date"
                      name="date"
                      type="datetime-local"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="crdv-type">Type</Label>
                    <select
                      id="crdv-type"
                      name="meetingType"
                      defaultValue="CALL"
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                    >
                      <option value="CALL">Appel Téléphonique</option>
                      <option value="MEET">Google Meet</option>
                      <option value="IN_PERSON">Visite sur place</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="crdv-notes">Notes pour le Co-Fondateur</Label>
                  <Textarea id="crdv-notes" name="notes" rows={2} />
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isPending}>
                    {isPending ? "Réservation..." : "Confirmer le RDV"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stale Lead Warning */}
      {staleLeads.length > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold">
              Relance recommandée ({staleLeads.length})
            </p>
            <p className="text-xs opacity-90">
              {staleLeads.map((l) => l.companyName).join(", ")} — en statut{" "}
              <strong>Intéressé</strong> depuis plus de 3 jours sans RDV.
              Fixez un RDV avec un Co-Fondateur !
            </p>
          </div>
        </div>
      )}

      {/* Personal KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Mes Prospects
            </CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-extrabold">{clients.length}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {clients.filter((c) => c.status === "SIGNE_PAYE").length} signés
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
              {formatMAD(pendingCommission)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Commissions encaissées
            </CardTitle>
            <Wallet className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-extrabold">
              {formatMAD(paidCommission)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* My Leads Table */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="text-base">
            Mon Pipeline ({clients.length} prospects)
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Entreprise</TableHead>
                <TableHead>Contact / WhatsApp</TableHead>
                <TableHead>Budget estimé</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">RDV</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-8 text-center text-sm text-muted-foreground"
                  >
                    Vous n&apos;avez pas encore ajouté de prospect.
                  </TableCell>
                </TableRow>
              ) : (
                clients.map((client) => {
                  const stale = isStaleLead(client, appointments);
                  return (
                    <TableRow key={client.id}>
                      <TableCell>
                        <div className="font-semibold flex items-center gap-2">
                          {client.companyName}
                          {stale && (
                            <Badge
                              variant="outline"
                              className="border-amber-300 bg-amber-50 text-amber-700 text-[10px]"
                            >
                              <AlertTriangle className="mr-1 h-3 w-3" />
                              &gt;3j
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {client.serviceNeeded || "—"}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm">{client.contactName || "—"}</p>
                        <a
                          href={getWhatsAppUrl(client.phone, client.companyName)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
                        >
                          <MessageCircle className="h-3 w-3" />
                          {client.phone}
                        </a>
                      </TableCell>
                      <TableCell className="font-semibold text-sm">
                        {formatMAD(client.dealAmount)}
                      </TableCell>
                      <TableCell>
                        {client.status === "SIGNE_PAYE" ? (
                          <Badge
                            variant="outline"
                            className={CLIENT_STATUS_META.SIGNE_PAYE.badgeClass}
                          >
                            Signé / Payé
                          </Badge>
                        ) : (
                          <Select
                            value={client.status}
                            disabled={isPending}
                            onValueChange={(v) =>
                              handleStatusChange(client.id, v as ClientStatus)
                            }
                          >
                            <SelectTrigger className="h-8 w-[145px] text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {COMMERCIAL_EDITABLE_STATUSES.map((s) => (
                                <SelectItem
                                  key={s}
                                  value={s}
                                  className="text-xs"
                                >
                                  {CLIENT_STATUS_META[s].label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openRdvForClient(client.id)}
                        >
                          <CalendarPlus className="mr-1.5 h-3.5 w-3.5 text-primary" />
                          Fixer RDV
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

