"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  ExternalLink,
  FileText,
  FolderOpen,
  Globe,
  LayoutGrid,
  List,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  Upload,
  CheckCircle2,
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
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
  addClientAssetAction,
  createClientAction,
  createDriveFolderAction,
  deleteClientAssetAction,
  updateClientDataRoomAction,
  updateClientStatusAction,
} from "@/app/actions";
import {
  CLIENT_STATUS_META,
  formatMAD,
  getWhatsAppUrl,
  isStaleLead,
  type AppointmentRecord,
  type ClientAssetRecord,
  type ClientRecord,
  type ClientStatus,
  type SafeUser,
} from "@/lib/types";

export function AdminClientsClient({
  clients,
  assets,
  appointments,
  users,
}: {
  clients: ClientRecord[];
  assets: ClientAssetRecord[];
  appointments: AppointmentRecord[];
  users: SafeUser[];
}) {
  const [view, setView] = React.useState<"table" | "grid">("table");
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("ALL");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [selectedClientId, setSelectedClientId] = React.useState<string | null>(
    null
  );
  const [signConfirmClient, setSignConfirmClient] =
    React.useState<ClientRecord | null>(null);
  const [confirmDealAmount, setConfirmDealAmount] = React.useState<string>("");
  const [isPending, startTransition] = React.useTransition();

  const commercials = users.filter((u) => u.role === "COMMERCIAL");
  const userMap = new Map(users.map((u) => [u.id, u]));

  const filtered = clients.filter((c) => {
    const matchesStatus = statusFilter === "ALL" || c.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.companyName.toLowerCase().includes(q) ||
      (c.contactName || "").toLowerCase().includes(q) ||
      (c.city || "").toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const selectedClient =
    clients.find((c) => c.id === selectedClientId) || null;
  const selectedAssets = selectedClient
    ? assets.filter((a) => a.clientId === selectedClient.id)
    : [];

  const handleCreate = (formData: FormData) => {
    startTransition(async () => {
      const res = await createClientAction(formData);
      if (res?.ok) setCreateOpen(false);
    });
  };

  const handleStatusChange = (client: ClientRecord, newStatus: ClientStatus) => {
    if (newStatus === "SIGNE_PAYE") {
      setSignConfirmClient(client);
      setConfirmDealAmount(String(client.dealAmount || 0));
      return;
    }
    startTransition(async () => {
      await updateClientStatusAction({ clientId: client.id, status: newStatus });
    });
  };

  const handleConfirmSigned = () => {
    if (!signConfirmClient) return;
    const amount = Number(confirmDealAmount) || 0;
    startTransition(async () => {
      await updateClientStatusAction({
        clientId: signConfirmClient.id,
        status: "SIGNE_PAYE",
        dealAmount: amount,
      });
      setSignConfirmClient(null);
    });
  };

  const handleUpdateDataRoom = (formData: FormData) => {
    startTransition(async () => {
      await updateClientDataRoomAction(formData);
    });
  };

  const handleCreateDriveFolder = (clientId: string) => {
    startTransition(async () => {
      await createDriveFolderAction(clientId);
    });
  };

  const handleAddAsset = (formData: FormData) => {
    startTransition(async () => {
      await addClientAssetAction(formData);
    });
  };

  const handleDeleteAsset = (assetId: string) => {
    startTransition(async () => {
      await deleteClientAssetAction(assetId);
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Clients &amp; Projets
          </h1>
          <p className="text-sm text-muted-foreground">
            Annuaire complet, Data Room Google Drive et déclenchement
            automatique des commissions.
          </p>
        </div>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button className="font-semibold">
              <Plus className="mr-2 h-4 w-4" />
              Nouveau Client / Projet
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Créer un Client / Projet</DialogTitle>
              <DialogDescription>
                Un dossier Google Drive sera automatiquement provisionné pour ce
                client.
              </DialogDescription>
            </DialogHeader>
            <form action={handleCreate} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="companyName">Entreprise *</Label>
                  <Input id="companyName" name="companyName" required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contactName">Contact</Label>
                  <Input id="contactName" name="contactName" />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Téléphone (WhatsApp) *</Label>
                  <Input
                    id="phone"
                    name="phone"
                    placeholder="+212661..."
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="city">Ville</Label>
                  <Input id="city" name="city" placeholder="Casablanca" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="dealAmount">Montant Pack (MAD)</Label>
                  <Input
                    id="dealAmount"
                    name="dealAmount"
                    type="number"
                    defaultValue={15000}
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="serviceNeeded">Service / Pack</Label>
                  <Input
                    id="serviceNeeded"
                    name="serviceNeeded"
                    placeholder="Site Web + SEO"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="commercialId">Commercial assigné</Label>
                  <select
                    id="commercialId"
                    name="commercialId"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                  >
                    {commercials.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" name="notes" rows={2} />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Création..." : "Créer & Provisionner Drive"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters & View Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher entreprise, ville, contact..."
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tous les statuts</SelectItem>
              {(Object.keys(CLIENT_STATUS_META) as ClientStatus[]).map((s) => (
                <SelectItem key={s} value={s}>
                  {CLIENT_STATUS_META[s].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1 w-fit">
          <Button
            variant={view === "table" ? "default" : "ghost"}
            size="sm"
            onClick={() => setView("table")}
            className="h-7 px-2.5 text-xs"
          >
            <List className="mr-1.5 h-3.5 w-3.5" />
            Table
          </Button>
          <Button
            variant={view === "grid" ? "default" : "ghost"}
            size="sm"
            onClick={() => setView("grid")}
            className="h-7 px-2.5 text-xs"
          >
            <LayoutGrid className="mr-1.5 h-3.5 w-3.5" />
            Grille
          </Button>
        </div>
      </div>

      {/* Table View */}
      {view === "table" ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Entreprise</TableHead>
                  <TableHead>Contact / WhatsApp</TableHead>
                  <TableHead>Ville</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Commercial</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Data Room</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((client) => {
                  const commercial = userMap.get(client.commercialId);
                  const stale = isStaleLead(client, appointments);
                  return (
                    <TableRow key={client.id}>
                      <TableCell>
                        <div className="font-semibold flex items-center gap-2">
                          <Link
                            href={`/admin/clients/${client.id}`}
                            className="hover:underline inline-flex items-center gap-1"
                          >
                            {client.companyName}
                            <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                          </Link>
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
                        <p className="text-xs text-muted-foreground truncate max-w-[220px]">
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
                      <TableCell className="text-sm">
                        {client.city || "—"}
                      </TableCell>
                      <TableCell className="font-semibold text-sm">
                        {formatMAD(client.dealAmount)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {commercial?.name || "—"}
                      </TableCell>
                      <TableCell>
                        <Select
                          value={client.status}
                          disabled={isPending}
                          onValueChange={(v) =>
                            handleStatusChange(client, v as ClientStatus)
                          }
                        >
                          <SelectTrigger className="h-8 w-[150px] text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {(
                              Object.keys(CLIENT_STATUS_META) as ClientStatus[]
                            ).map((s) => (
                              <SelectItem key={s} value={s} className="text-xs">
                                {CLIENT_STATUS_META[s].label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button asChild size="sm" className="rounded-full font-bold text-xs">
                            <Link href={`/admin/clients/${client.id}`}>
                              Espace Projet
                              <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                            </Link>
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            title="Aperçu rapide Data Room"
                            onClick={() => setSelectedClientId(client.id)}
                          >
                            <FolderOpen className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((client) => {
            const commercial = userMap.get(client.commercialId);
            const stale = isStaleLead(client, appointments);
            return (
              <Card key={client.id} className="flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">
                        {client.companyName}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {client.city || "Maroc"} • {client.contactName || "—"}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={`text-[11px] ${CLIENT_STATUS_META[client.status].badgeClass}`}
                    >
                      {CLIENT_STATUS_META[client.status].label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {client.serviceNeeded || "Aucun service renseigné"}
                  </p>
                  {stale && (
                    <Badge
                      variant="outline"
                      className="border-amber-300 bg-amber-50 text-amber-700 text-[11px]"
                    >
                      <AlertTriangle className="mr-1 h-3 w-3" />
                      Inactif &gt; 3 jours sans RDV
                    </Badge>
                  )}
                  <div className="flex items-center justify-between text-sm pt-1 border-t border-border">
                    <span className="font-bold">
                      {formatMAD(client.dealAmount)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {commercial?.name}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button asChild variant="outline" size="sm" className="flex-1">
                      <a
                        href={getWhatsAppUrl(client.phone, client.companyName)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <MessageCircle className="mr-1.5 h-3.5 w-3.5 text-emerald-600" />
                        WhatsApp
                      </a>
                    </Button>
                    <Button asChild size="sm" className="flex-1 font-bold">
                      <Link href={`/admin/clients/${client.id}`}>
                        Espace Projet
                        <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Confirm Signé / Payé Modal (Triggers Commission Engine) */}
      <Dialog
        open={Boolean(signConfirmClient)}
        onOpenChange={(open) => !open && setSignConfirmClient(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              Confirmer Signé / Payé
            </DialogTitle>
            <DialogDescription>
              Passer <strong>{signConfirmClient?.companyName}</strong> en{" "}
              <strong>Signé / Payé</strong> va automatiquement calculer la
              commission du commercial et envoyer une notification.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="confirmDealAmount">Montant final du deal (MAD)</Label>
            <Input
              id="confirmDealAmount"
              type="number"
              value={confirmDealAmount}
              onChange={(e) => setConfirmDealAmount(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setSignConfirmClient(null)}
            >
              Annuler
            </Button>
            <Button onClick={handleConfirmSigned} disabled={isPending}>
              {isPending ? "Validation..." : "Valider & Générer Commission"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Slide-over Client Data Room Drawer (Google Drive + Links + Assets) */}
      <Sheet
        open={Boolean(selectedClient)}
        onOpenChange={(open) => !open && setSelectedClientId(null)}
      >
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          {selectedClient && (
            <div className="space-y-6 pb-8">
              <SheetHeader>
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={
                      CLIENT_STATUS_META[selectedClient.status].badgeClass
                    }
                  >
                    {CLIENT_STATUS_META[selectedClient.status].label}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatMAD(selectedClient.dealAmount)}
                  </span>
                </div>
                <SheetTitle className="text-xl">
                  {selectedClient.companyName}
                </SheetTitle>
                <SheetDescription>
                  Data Room Google Drive, liens projet (Figma / Staging / Live)
                  et fichiers clients.
                </SheetDescription>
              </SheetHeader>

              {/* Google Drive Folder Section */}
              <div className="rounded-xl border border-border bg-muted/40 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold flex items-center gap-2">
                    <FolderOpen className="h-4 w-4 text-primary" />
                    Dossier Google Drive
                  </p>
                  {selectedClient.driveFolderUrl ? (
                    <Button asChild size="sm" variant="outline">
                      <a
                        href={selectedClient.driveFolderUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Ouvrir Drive
                        <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                      </a>
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      disabled={isPending}
                      onClick={() =>
                        handleCreateDriveFolder(selectedClient.id)
                      }
                    >
                      Créer Dossier Drive
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground break-all">
                  {selectedClient.driveFolderUrl ||
                    "Aucun dossier synchronisé pour le moment."}
                </p>
              </div>

              {/* Project Links & Notes Form */}
              <form
                key={selectedClient.id}
                action={handleUpdateDataRoom}
                className="space-y-3"
              >
                <input type="hidden" name="clientId" value={selectedClient.id} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="dr-deal">Montant (MAD)</Label>
                    <Input
                      id="dr-deal"
                      name="dealAmount"
                      type="number"
                      defaultValue={selectedClient.dealAmount}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="dr-figma">Lien Figma</Label>
                    <Input
                      id="dr-figma"
                      name="figmaUrl"
                      placeholder="https://figma.com/..."
                      defaultValue={selectedClient.figmaUrl || ""}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="dr-web" className="flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5" />
                    URL Staging / Site Live
                  </Label>
                  <Input
                    id="dr-web"
                    name="websiteUrl"
                    placeholder="https://staging..."
                    defaultValue={selectedClient.websiteUrl || ""}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="dr-notes">Notes internes</Label>
                  <Textarea
                    id="dr-notes"
                    name="notes"
                    rows={2}
                    defaultValue={selectedClient.notes || ""}
                  />
                </div>
                <Button type="submit" size="sm" disabled={isPending}>
                  Enregistrer les liens &amp; notes
                </Button>
              </form>

              {/* Upload / Add File to Data Room */}
              <div className="space-y-3 border-t border-border pt-4">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <Upload className="h-4 w-4 text-primary" />
                  Fichiers &amp; Livrables ({selectedAssets.length})
                </h3>

                <form
                  action={handleAddAsset}
                  className="grid gap-2 sm:grid-cols-12"
                >
                  <input
                    type="hidden"
                    name="clientId"
                    value={selectedClient.id}
                  />
                  <Input
                    name="name"
                    placeholder="Ex: Contrat_Signe.pdf"
                    required
                    className="sm:col-span-5"
                  />
                  <select
                    name="fileType"
                    className="sm:col-span-3 flex h-9 rounded-md border border-input bg-transparent px-2 text-xs"
                  >
                    <option value="LOGO">LOGO</option>
                    <option value="PDF">PDF</option>
                    <option value="DEVIS">DEVIS</option>
                    <option value="CONTRACT">CONTRACT</option>
                    <option value="OTHER">OTHER</option>
                  </select>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={isPending}
                    className="sm:col-span-4"
                  >
                    + Ajouter Drive
                  </Button>
                </form>

                <div className="space-y-2">
                  {selectedAssets.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-3 text-center border border-dashed rounded-lg">
                      Aucun fichier dans cette Data Room.
                    </p>
                  ) : (
                    selectedAssets.map((asset) => (
                      <div
                        key={asset.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText className="h-4 w-4 text-primary shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-medium truncate">
                              {asset.name}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {asset.fileType}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button asChild variant="ghost" size="icon" className="h-7 w-7">
                            <a
                              href={asset.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label="Ouvrir"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive"
                            onClick={() => handleDeleteAsset(asset.id)}
                            aria-label="Supprimer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

