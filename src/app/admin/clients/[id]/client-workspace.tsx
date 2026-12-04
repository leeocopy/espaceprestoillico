"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Check,
  Columns3,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Film,
  FolderKanban,
  FolderOpen,
  Globe,
  Image as ImageIcon,
  Link2,
  List,
  Loader2,
  MessageCircle,
  Palette,
  Plus,
  Save,
  Share2,
  Trash2,
  Upload,
  UploadCloud,
  User,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  addClientAssetAction,
  createDriveFolderAction,
  createTaskAction,
  deleteClientAssetAction,
  deleteTaskAction,
  updateClientBrandAndBriefAction,
  updateTaskStatusAction,
} from "@/app/actions";
import {
  ASSET_TYPE_META,
  CLIENT_STATUS_META,
  formatMAD,
  getWhatsAppUrl,
  MEETING_TYPE_LABELS,
  PRIORITY_META,
  TASK_CATEGORY_META,
  TASK_STATUS_META,
  type AppointmentRecord,
  type AssetFileType,
  type ClientAssetRecord,
  type ClientRecord,
  type SafeUser,
  type TaskCategory,
  type TaskRecord,
  type TaskStatus,
} from "@/lib/types";

const TASK_COLUMNS: TaskStatus[] = [
  "A_FAIRE",
  "EN_COURS",
  "EN_REVISION",
  "TERMINE",
];

function AssetIcon({ type }: { type: AssetFileType }) {
  switch (type) {
    case "PHOTOS":
      return <ImageIcon className="h-4 w-4 text-sky-500" />;
    case "VIDEO":
      return <Film className="h-4 w-4 text-purple-500" />;
    case "CHARTE":
    case "LOGO":
      return <Palette className="h-4 w-4 text-lime-600 dark:text-primary" />;
    default:
      return <FileText className="h-4 w-4 text-amber-500" />;
  }
}

export function ClientWorkspace({
  client,
  tasks,
  assets,
  appointments,
  admins,
  commercialName,
}: {
  client: ClientRecord;
  tasks: TaskRecord[];
  assets: ClientAssetRecord[];
  appointments: AppointmentRecord[];
  admins: SafeUser[];
  commercialName: string;
}) {
  const router = useRouter();
  const [taskView, setTaskView] = React.useState<"kanban" | "list">("kanban");
  const [categoryFilter, setCategoryFilter] = React.useState<string>("ALL");
  const [assetFilter, setAssetFilter] = React.useState<string>("ALL");
  const [uploadMode, setUploadMode] = React.useState<"pc" | "link">("pc");
  const [uploadFileType, setUploadFileType] =
    React.useState<AssetFileType>("PHOTOS");
  const [isDragging, setIsDragging] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [uploadFeedback, setUploadFeedback] = React.useState<string | null>(
    null
  );
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [taskModalOpen, setTaskModalOpen] = React.useState(false);
  const [copiedHex, setCopiedHex] = React.useState<string | null>(null);
  const [savedNotice, setSavedNotice] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const uploadLocalFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setUploading(true);
    setUploadFeedback(null);
    try {
      const fd = new FormData();
      fd.append("clientId", client.id);
      fd.append("fileType", uploadFileType);
      for (const f of files) {
        fd.append("files", f);
      }

      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadFeedback(`Erreur : ${data.error || "Upload échoué"}`);
      } else {
        setUploadFeedback(
          `✓ ${data.count} fichier${data.count > 1 ? "s" : ""} importé${data.count > 1 ? "s" : ""} avec succès !`
        );
        router.refresh();
      }
    } catch {
      setUploadFeedback("Erreur réseau lors de l'importation.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const adminMap = new Map(admins.map((a) => [a.id, a]));
  const doneTasks = tasks.filter((t) => t.status === "TERMINE").length;

  const filteredTasks = tasks.filter((t) => {
    if (categoryFilter === "ALL") return true;
    return (t.category || "SITE_WEB") === categoryFilter;
  });

  const filteredAssets = assets.filter((a) => {
    if (assetFilter === "ALL") return true;
    return a.fileType === assetFilter;
  });

  const handleCopyHex = (hex: string) => {
    navigator.clipboard?.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  const handleCreateTask = (formData: FormData) => {
    startTransition(async () => {
      const res = await createTaskAction(formData);
      if (res?.ok) setTaskModalOpen(false);
    });
  };

  const handleTaskStatus = (taskId: string, status: TaskStatus) => {
    startTransition(async () => {
      await updateTaskStatusAction(taskId, status);
    });
  };

  const handleDeleteTask = (taskId: string) => {
    startTransition(async () => {
      await deleteTaskAction(taskId);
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

  const handleCreateDrive = () => {
    startTransition(async () => {
      await createDriveFolderAction(client.id);
    });
  };

  const handleSaveBrandOrBrief = (formData: FormData, label: string) => {
    setSavedNotice(null);
    startTransition(async () => {
      const res = await updateClientBrandAndBriefAction(formData);
      if (res?.ok) {
        setSavedNotice(label);
        setTimeout(() => setSavedNotice(null), 2500);
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Header */}
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link href="/admin/clients">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Retour aux Clients &amp; Projets
          </Link>
        </Button>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className={CLIENT_STATUS_META[client.status].badgeClass}
                >
                  {CLIENT_STATUS_META[client.status].label}
                </Badge>
                <Badge variant="secondary" className="font-bold">
                  {formatMAD(client.dealAmount)}
                </Badge>
                {client.city && (
                  <span className="text-xs text-muted-foreground">
                    • {client.city}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {client.companyName}
              </h1>

              <p className="text-sm text-muted-foreground">
                {client.serviceNeeded || "Projet Agence Presto Illico"} •
                Contact :{" "}
                <span className="font-semibold text-foreground">
                  {client.contactName || "—"}
                </span>{" "}
                • Commercial :{" "}
                <span className="font-semibold text-foreground">
                  {commercialName}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" size="sm" className="rounded-full">
                <a
                  href={getWhatsAppUrl(client.phone, client.companyName)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle className="mr-1.5 h-4 w-4 text-emerald-500" />
                  WhatsApp
                </a>
              </Button>
              {client.driveFolderUrl ? (
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="rounded-full"
                >
                  <a
                    href={client.driveFolderUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <FolderOpen className="mr-1.5 h-4 w-4" />
                    Google Drive
                    <ExternalLink className="ml-1 h-3 w-3" />
                  </a>
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full"
                  disabled={isPending}
                  onClick={handleCreateDrive}
                >
                  <FolderOpen className="mr-1.5 h-4 w-4" />
                  Créer Dossier Drive
                </Button>
              )}
              <Button
                size="sm"
                className="rounded-full font-bold"
                onClick={() => setTaskModalOpen(true)}
              >
                <Plus className="mr-1.5 h-4 w-4" />
                Nouvelle Tâche
              </Button>
            </div>
          </div>

          {/* Quick Project Metrics Strip */}
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4 sm:grid-cols-4">
            <div>
              <p className="text-[11px] text-muted-foreground">
                Tâches terminées
              </p>
              <p className="text-lg font-extrabold">
                {doneTasks} / {tasks.length}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">
                Médias &amp; Fichiers
              </p>
              <p className="text-lg font-extrabold">{assets.length}</p>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">
                Couleurs Charte
              </p>
              <div className="mt-1 flex items-center gap-1.5">
                {(client.brandColors || []).length > 0 ? (
                  (client.brandColors || []).slice(0, 5).map((hex) => (
                    <span
                      key={hex}
                      title={hex}
                      className="h-5 w-5 rounded-full border border-border shadow-xs"
                      style={{ backgroundColor: hex }}
                    />
                  ))
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Non définie
                  </span>
                )}
              </div>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">RDV liés</p>
              <p className="text-lg font-extrabold">{appointments.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main 4-Tab Project Workspace */}
      <Tabs defaultValue="tasks" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto p-1">
          <TabsTrigger value="tasks" className="gap-1.5 py-2 text-xs sm:text-sm">
            <FolderKanban className="h-4 w-4" />
            Tâches ({tasks.length})
          </TabsTrigger>
          <TabsTrigger value="media" className="gap-1.5 py-2 text-xs sm:text-sm">
            <ImageIcon className="h-4 w-4" />
            Médias &amp; Drive ({assets.length})
          </TabsTrigger>
          <TabsTrigger value="brand" className="gap-1.5 py-2 text-xs sm:text-sm">
            <Palette className="h-4 w-4" />
            Charte Graphique
          </TabsTrigger>
          <TabsTrigger value="brief" className="gap-1.5 py-2 text-xs sm:text-sm">
            <FileText className="h-4 w-4" />
            Brief &amp; Liens
          </TabsTrigger>
        </TabsList>

        {/* ================= TAB 1: CLIENT TASKS ================= */}
        <TabsContent value="tasks" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                size="sm"
                variant={categoryFilter === "ALL" ? "default" : "outline"}
                className="h-7 rounded-full text-xs"
                onClick={() => setCategoryFilter("ALL")}
              >
                Tout ({tasks.length})
              </Button>
              {(Object.keys(TASK_CATEGORY_META) as TaskCategory[]).map(
                (cat) => {
                  const count = tasks.filter(
                    (t) => (t.category || "SITE_WEB") === cat
                  ).length;
                  return (
                    <Button
                      key={cat}
                      size="sm"
                      variant={categoryFilter === cat ? "default" : "outline"}
                      className="h-7 rounded-full text-xs"
                      onClick={() => setCategoryFilter(cat)}
                    >
                      {TASK_CATEGORY_META[cat].label} ({count})
                    </Button>
                  );
                }
              )}
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1 w-fit">
              <Button
                variant={taskView === "kanban" ? "default" : "ghost"}
                size="sm"
                onClick={() => setTaskView("kanban")}
                className="h-7 px-2.5 text-xs"
              >
                <Columns3 className="mr-1.5 h-3.5 w-3.5" />
                Kanban
              </Button>
              <Button
                variant={taskView === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setTaskView("list")}
                className="h-7 px-2.5 text-xs"
              >
                <List className="mr-1.5 h-3.5 w-3.5" />
                Liste
              </Button>
            </div>
          </div>

          {taskView === "kanban" ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {TASK_COLUMNS.map((col) => {
                const colTasks = filteredTasks.filter((t) => t.status === col);
                const meta = TASK_STATUS_META[col];
                return (
                  <div
                    key={col}
                    className={`flex flex-col rounded-xl border border-border border-t-4 ${meta.headerClass} bg-muted/30 p-3 space-y-3`}
                  >
                    <div className="flex items-center justify-between px-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`}
                        />
                        <h3 className="text-sm font-bold">{meta.label}</h3>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {colTasks.length}
                      </Badge>
                    </div>

                    <div className="space-y-2.5">
                      {colTasks.length === 0 ? (
                        <p className="rounded-lg border border-dashed border-border py-6 text-center text-xs text-muted-foreground">
                          Aucune tâche
                        </p>
                      ) : (
                        colTasks.map((task) => {
                          const assignee = task.assigneeId
                            ? adminMap.get(task.assigneeId)
                            : null;
                          const cat = task.category || "SITE_WEB";
                          return (
                            <Card key={task.id} className="shadow-xs">
                              <CardContent className="p-3.5 space-y-2.5">
                                <div className="flex items-start justify-between gap-1.5">
                                  <div className="flex flex-wrap gap-1">
                                    <Badge
                                      variant="outline"
                                      className={`text-[10px] ${TASK_CATEGORY_META[cat].badgeClass}`}
                                    >
                                      {TASK_CATEGORY_META[cat].label}
                                    </Badge>
                                    <Badge
                                      variant="outline"
                                      className={`text-[10px] ${PRIORITY_META[task.priority].badgeClass}`}
                                    >
                                      {PRIORITY_META[task.priority].label}
                                    </Badge>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteTask(task.id)}
                                    className="text-muted-foreground hover:text-destructive shrink-0"
                                    aria-label="Supprimer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>

                                <div>
                                  <p className="text-sm font-bold leading-snug">
                                    {task.title}
                                  </p>
                                  {task.description && (
                                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                      {task.description}
                                    </p>
                                  )}
                                </div>

                                <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground pt-1 border-t border-border">
                                  <span className="inline-flex items-center gap-1">
                                    <User className="h-3 w-3" />
                                    {assignee
                                      ? assignee.name.split(" ")[0]
                                      : "—"}
                                  </span>
                                  {task.dueDate && (
                                    <span className="inline-flex items-center gap-1">
                                      <Calendar className="h-3 w-3" />
                                      {new Date(
                                        task.dueDate
                                      ).toLocaleDateString("fr-FR", {
                                        day: "2-digit",
                                        month: "short",
                                      })}
                                    </span>
                                  )}
                                </div>

                                <Select
                                  value={task.status}
                                  disabled={isPending}
                                  onValueChange={(v) =>
                                    handleTaskStatus(task.id, v as TaskStatus)
                                  }
                                >
                                  <SelectTrigger className="h-7 w-full text-[11px]">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {TASK_COLUMNS.map((c) => (
                                      <SelectItem
                                        key={c}
                                        value={c}
                                        className="text-xs"
                                      >
                                        {TASK_STATUS_META[c].label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </CardContent>
                            </Card>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tâche</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead>Co-Fondateur</TableHead>
                      <TableHead>Priorité</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTasks.map((task) => {
                      const assignee = task.assigneeId
                        ? adminMap.get(task.assigneeId)
                        : null;
                      const cat = task.category || "SITE_WEB";
                      return (
                        <TableRow key={task.id}>
                          <TableCell>
                            <p className="font-semibold text-sm">
                              {task.title}
                            </p>
                            {task.description && (
                              <p className="text-xs text-muted-foreground line-clamp-1">
                                {task.description}
                              </p>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={`text-[11px] ${TASK_CATEGORY_META[cat].badgeClass}`}
                            >
                              {TASK_CATEGORY_META[cat].label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            {assignee?.name || "—"}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={`text-[11px] ${PRIORITY_META[task.priority].badgeClass}`}
                            >
                              {PRIORITY_META[task.priority].label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Select
                              value={task.status}
                              disabled={isPending}
                              onValueChange={(v) =>
                                handleTaskStatus(task.id, v as TaskStatus)
                              }
                            >
                              <SelectTrigger className="h-8 w-[140px] text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {TASK_COLUMNS.map((c) => (
                                  <SelectItem
                                    key={c}
                                    value={c}
                                    className="text-xs"
                                  >
                                    {TASK_STATUS_META[c].label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive"
                              onClick={() => handleDeleteTask(task.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}
        </TabsContent>

        {/* ================= TAB 2: MEDIA & DRIVE DATA ROOM ================= */}
        <TabsContent value="media" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  Importer des Médias &amp; Fichiers — {client.companyName}
                </CardTitle>
                <CardDescription>
                  Importez directement depuis votre PC / téléphone ou ajoutez un
                  lien Google Drive, WeTransfer, Canva ou Dropbox.
                </CardDescription>
              </div>
              <div className="flex items-center gap-1 rounded-full border border-border bg-muted/40 p-1 w-fit shrink-0">
                <Button
                  type="button"
                  size="sm"
                  variant={uploadMode === "pc" ? "default" : "ghost"}
                  className="h-7 rounded-full px-3 text-xs font-semibold"
                  onClick={() => setUploadMode("pc")}
                >
                  <UploadCloud className="mr-1.5 h-3.5 w-3.5" />
                  Depuis mon PC
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={uploadMode === "link" ? "default" : "ghost"}
                  className="h-7 rounded-full px-3 text-xs font-semibold"
                  onClick={() => setUploadMode("link")}
                >
                  <Link2 className="mr-1.5 h-3.5 w-3.5" />
                  Lien Drive / URL
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              {uploadMode === "pc" ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <Label
                      htmlFor="upload-cat"
                      className="text-xs text-muted-foreground"
                    >
                      Catégorie par défaut :
                    </Label>
                    <select
                      id="upload-cat"
                      value={uploadFileType}
                      onChange={(e) =>
                        setUploadFileType(e.target.value as AssetFileType)
                      }
                      className="h-8 rounded-md border border-input bg-transparent px-3 text-xs font-medium"
                    >
                      {(Object.keys(ASSET_TYPE_META) as AssetFileType[]).map(
                        (t) => (
                          <option key={t} value={t}>
                            {ASSET_TYPE_META[t].label}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      if (e.dataTransfer.files?.length) {
                        void uploadLocalFiles(e.dataTransfer.files);
                      }
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${
                      isDragging
                        ? "border-primary bg-accent/60"
                        : "border-border hover:border-primary/70 hover:bg-muted/30"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*,video/*,.pdf,.svg,.zip,.rar,.doc,.docx,.ppt,.pptx,.ai,.psd"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          void uploadLocalFiles(e.target.files);
                        }
                      }}
                    />
                    {uploading ? (
                      <>
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-sm font-semibold">
                          Importation en cours...
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/15">
                          <UploadCloud className="h-6 w-6 text-foreground dark:text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-bold">
                            Glissez-déposez vos fichiers ici ou cliquez pour
                            parcourir
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Photos (JPG, PNG, WEBP), Vidéos (MP4, MOV), Charte
                            PDF, Logos (SVG), ZIP — plusieurs fichiers à la fois
                          </p>
                        </div>
                      </>
                    )}
                  </div>

                  {uploadFeedback && (
                    <p className="text-xs font-semibold text-emerald-600 dark:text-primary">
                      {uploadFeedback}
                    </p>
                  )}
                </div>
              ) : (
                <form
                  action={handleAddAsset}
                  className="grid gap-3 sm:grid-cols-12"
                >
                  <input type="hidden" name="clientId" value={client.id} />
                  <div className="sm:col-span-4">
                    <Input
                      name="name"
                      placeholder="Ex: Shooting_Chambres_HD.zip"
                      required
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <select
                      name="fileType"
                      defaultValue="PHOTOS"
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-xs font-medium"
                    >
                      {(Object.keys(ASSET_TYPE_META) as AssetFileType[]).map(
                        (t) => (
                          <option key={t} value={t}>
                            {ASSET_TYPE_META[t].label}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <Input
                      name="fileUrl"
                      placeholder="Lien Drive / WeTransfer / Canva..."
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={isPending}
                    className="sm:col-span-2 rounded-full font-bold"
                  >
                    + Ajouter
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          <div className="flex flex-wrap gap-1.5">
            <Button
              size="sm"
              variant={assetFilter === "ALL" ? "default" : "outline"}
              className="h-7 rounded-full text-xs"
              onClick={() => setAssetFilter("ALL")}
            >
              Tous ({assets.length})
            </Button>
            {(Object.keys(ASSET_TYPE_META) as AssetFileType[]).map((t) => {
              const count = assets.filter((a) => a.fileType === t).length;
              if (count === 0) return null;
              return (
                <Button
                  key={t}
                  size="sm"
                  variant={assetFilter === t ? "default" : "outline"}
                  className="h-7 rounded-full text-xs"
                  onClick={() => setAssetFilter(t)}
                >
                  {ASSET_TYPE_META[t].label} ({count})
                </Button>
              );
            })}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAssets.length === 0 ? (
              <Card className="sm:col-span-2 lg:col-span-3">
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  Aucun média dans cette catégorie pour le moment.
                </CardContent>
              </Card>
            ) : (
              filteredAssets.map((asset) => {
                const isLocalImage =
                  (asset.fileUrl.startsWith("/uploads/") &&
                    /\.(png|jpe?g|webp|gif|svg)$/i.test(asset.fileUrl)) ||
                  asset.fileUrl.startsWith("data:image/");
                const isDownloadable =
                  asset.fileUrl.startsWith("/uploads/") ||
                  asset.fileUrl.startsWith("data:");
                return (
                  <Card key={asset.id} className="overflow-hidden">
                    {isLocalImage && (
                      <div className="h-36 w-full bg-muted overflow-hidden border-b border-border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={asset.fileUrl}
                          alt={asset.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <CardContent className="p-4 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                          <AssetIcon type={asset.fileType} />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <p className="text-sm font-semibold truncate">
                            {asset.name}
                          </p>
                          <div className="flex items-center gap-1.5">
                            <Badge
                              variant="outline"
                              className={`text-[10px] ${ASSET_TYPE_META[asset.fileType].badgeClass}`}
                            >
                              {ASSET_TYPE_META[asset.fileType].label}
                            </Badge>
                            {isDownloadable && (
                              <span className="text-[10px] text-muted-foreground">
                                Fichier importé
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {isDownloadable && (
                          <Button
                            asChild
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                          >
                            <a
                              href={asset.fileUrl}
                              download={asset.name}
                              aria-label="Télécharger"
                            >
                              <Download className="h-4 w-4" />
                            </a>
                          </Button>
                        )}
                        <Button
                          asChild
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                        >
                          <a
                            href={asset.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Ouvrir fichier"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => handleDeleteAsset(asset.id)}
                          aria-label="Supprimer fichier"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </TabsContent>

        {/* ================= TAB 3: CLIENT BRAND KIT / CHARTE ================= */}
        <TabsContent value="brand" className="space-y-4">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Visual Preview */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Palette &amp; Identité Visuelle — {client.companyName}
                </CardTitle>
                <CardDescription>
                  Cliquez sur une couleur pour copier son code HEX.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {(client.brandColors || []).length === 0 ? (
                    <p className="col-span-4 text-xs text-muted-foreground">
                      Aucune couleur enregistrée. Ajoutez-les dans le formulaire
                      ci-contre.
                    </p>
                  ) : (
                    (client.brandColors || []).map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => handleCopyHex(hex)}
                        className="group flex flex-col overflow-hidden rounded-xl border border-border text-left transition-transform hover:scale-[1.02]"
                      >
                        <div
                          className="h-16 w-full"
                          style={{ backgroundColor: hex }}
                        />
                        <div className="flex items-center justify-between px-2.5 py-2 bg-card">
                          <span className="font-mono text-xs font-semibold">
                            {hex}
                          </span>
                          {copiedHex === hex ? (
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="h-3.5 w-3.5 text-muted-foreground opacity-60 group-hover:opacity-100" />
                          )}
                        </div>
                      </button>
                    ))
                  )}
                </div>

                <div className="rounded-xl border border-border bg-muted/40 p-4 space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Typographies
                  </p>
                  <p className="text-sm font-bold">
                    {client.brandFonts || "Non renseignée"}
                  </p>
                </div>

                {client.brandGuideUrl && (
                  <Button asChild variant="outline" className="w-full">
                    <a
                      href={client.brandGuideUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <FileText className="mr-2 h-4 w-4" />
                      Ouvrir le PDF de la Charte Graphique
                      <ExternalLink className="ml-2 h-3.5 w-3.5" />
                    </a>
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Edit Brand Kit Form */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Modifier la Charte Client
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  action={(fd) =>
                    handleSaveBrandOrBrief(fd, "Charte graphique enregistrée !")
                  }
                  className="space-y-4"
                >
                  <input type="hidden" name="clientId" value={client.id} />
                  <div className="space-y-1.5">
                    <Label htmlFor="brandColors">
                      Couleurs HEX (séparées par des virgules)
                    </Label>
                    <Input
                      id="brandColors"
                      name="brandColors"
                      placeholder="#2C3E2D, #D4A373, #FAF6F0, #1C1B19"
                      defaultValue={(client.brandColors || []).join(", ")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="brandFonts">Polices / Typographies</Label>
                    <Input
                      id="brandFonts"
                      name="brandFonts"
                      placeholder="Ex: Montserrat Bold · Inter"
                      defaultValue={client.brandFonts || ""}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="brandGuideUrl">
                      Lien PDF Charte Graphique (Drive / Canva)
                    </Label>
                    <Input
                      id="brandGuideUrl"
                      name="brandGuideUrl"
                      placeholder="https://drive.google.com/..."
                      defaultValue={client.brandGuideUrl || ""}
                    />
                  </div>
                  {savedNotice && (
                    <p className="text-xs font-semibold text-emerald-600 dark:text-primary">
                      ✓ {savedNotice}
                    </p>
                  )}
                  <Button
                    type="submit"
                    disabled={isPending}
                    className="rounded-full font-bold"
                  >
                    <Save className="mr-2 h-4 w-4" />
                    Enregistrer la charte
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ================= TAB 4: BRIEF, DATA & LINKS ================= */}
        <TabsContent value="brief" className="space-y-4">
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">
                  Brief, Données Client &amp; Liens Projet
                </CardTitle>
                <CardDescription>
                  Toutes les informations fournies par {client.companyName}{" "}
                  (textes site, scripts vidéo, cible Ads, accès, liens).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  action={(fd) =>
                    handleSaveBrandOrBrief(fd, "Brief & liens enregistrés !")
                  }
                  className="space-y-4"
                >
                  <input type="hidden" name="clientId" value={client.id} />
                  <div className="space-y-1.5">
                    <Label htmlFor="brief">
                      Brief complet &amp; Données fournies par le client
                    </Label>
                    <Textarea
                      id="brief"
                      name="brief"
                      rows={5}
                      placeholder="Ex: Cible, offres, textes pour le site web, idées de vidéos/Reels, budget Ads..."
                      defaultValue={client.brief || ""}
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="b-figma">Lien Figma</Label>
                      <Input
                        id="b-figma"
                        name="figmaUrl"
                        defaultValue={client.figmaUrl || ""}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="b-web"
                        className="flex items-center gap-1.5"
                      >
                        <Globe className="h-3.5 w-3.5" />
                        Site Web / Staging
                      </Label>
                      <Input
                        id="b-web"
                        name="websiteUrl"
                        defaultValue={client.websiteUrl || ""}
                      />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="b-social"
                        className="flex items-center gap-1.5"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        Instagram / Réseaux / Ads Manager
                      </Label>
                      <Input
                        id="b-social"
                        name="socialUrl"
                        defaultValue={client.socialUrl || ""}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="b-drive">Dossier Google Drive</Label>
                      <Input
                        id="b-drive"
                        name="driveFolderUrl"
                        defaultValue={client.driveFolderUrl || ""}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="b-notes">Notes internes Co-Fondateurs</Label>
                    <Textarea
                      id="b-notes"
                      name="notes"
                      rows={2}
                      defaultValue={client.notes || ""}
                    />
                  </div>
                  {savedNotice && (
                    <p className="text-xs font-semibold text-emerald-600 dark:text-primary">
                      ✓ {savedNotice}
                    </p>
                  )}
                  <Button
                    type="submit"
                    disabled={isPending}
                    className="rounded-full font-bold"
                  >
                    <Save className="mr-2 h-4 w-4" />
                    Enregistrer le brief &amp; liens
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Client Appointments Sidebar */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Historique RDV ({appointments.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {appointments.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-4 text-center">
                    Aucun RDV enregistré pour ce client.
                  </p>
                ) : (
                  appointments.map((rdv) => {
                    const admin = adminMap.get(rdv.assignedAdminId);
                    return (
                      <div
                        key={rdv.id}
                        className="rounded-lg border border-border p-3 space-y-1"
                      >
                        <p className="text-xs font-bold">{rdv.title}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {MEETING_TYPE_LABELS[rdv.meetingType]} •{" "}
                          {admin?.name || "—"}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {new Date(rdv.date).toLocaleString("fr-FR", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Create Task Modal (Pre-bound to this client) */}
      <Dialog open={taskModalOpen} onOpenChange={setTaskModalOpen}>
        <DialogTrigger asChild>
          <span className="hidden" />
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              Nouvelle tâche — {client.companyName}
            </DialogTitle>
            <DialogDescription>
              Ajoutez une tâche Site Web, Posts, Ads, Vidéo ou Branding pour ce
              client.
            </DialogDescription>
          </DialogHeader>
          <form action={handleCreateTask} className="space-y-3">
            <input type="hidden" name="clientId" value={client.id} />
            <div className="space-y-1.5">
              <Label htmlFor="ct-title">Titre *</Label>
              <Input
                id="ct-title"
                name="title"
                placeholder="Ex: Créer 8 posts Instagram + 2 Reels"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ct-desc">Détails / Brief tâche</Label>
              <Textarea id="ct-desc" name="description" rows={2} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ct-cat">Type de service</Label>
                <select
                  id="ct-cat"
                  name="category"
                  defaultValue="SITE_WEB"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                >
                  {(Object.keys(TASK_CATEGORY_META) as TaskCategory[]).map(
                    (cat) => (
                      <option key={cat} value={cat}>
                        {TASK_CATEGORY_META[cat].label}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ct-admin">Co-Fondateur assigné</Label>
                <select
                  id="ct-admin"
                  name="assigneeId"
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
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="ct-priority">Priorité</Label>
                <select
                  id="ct-priority"
                  name="priority"
                  defaultValue="HAUTE"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                >
                  <option value="BASSE">Basse</option>
                  <option value="MOYENNE">Moyenne</option>
                  <option value="HAUTE">Haute</option>
                  <option value="URGENTE">Urgente</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ct-status">Statut</Label>
                <select
                  id="ct-status"
                  name="status"
                  defaultValue="A_FAIRE"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                >
                  {TASK_COLUMNS.map((c) => (
                    <option key={c} value={c}>
                      {TASK_STATUS_META[c].label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ct-due">Échéance</Label>
                <Input id="ct-due" name="dueDate" type="date" />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isPending} className="rounded-full font-bold">
                {isPending ? "Création..." : "Ajouter la tâche"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

