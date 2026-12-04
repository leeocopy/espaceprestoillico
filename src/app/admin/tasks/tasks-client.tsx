"use client";

import * as React from "react";
import {
  Calendar,
  Columns3,
  List,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  createTaskAction,
  deleteTaskAction,
  updateTaskStatusAction,
} from "@/app/actions";
import {
  PRIORITY_META,
  TASK_STATUS_META,
  type ClientRecord,
  type SafeUser,
  type TaskRecord,
  type TaskStatus,
} from "@/lib/types";

const COLUMNS: TaskStatus[] = ["A_FAIRE", "EN_COURS", "EN_REVISION", "TERMINE"];

export function AdminTasksClient({
  tasks,
  clients,
  admins,
}: {
  tasks: TaskRecord[];
  clients: ClientRecord[];
  admins: SafeUser[];
}) {
  const [view, setView] = React.useState<"kanban" | "list">("kanban");
  const [clientFilter, setClientFilter] = React.useState<string>("ALL");
  const [assigneeFilter, setAssigneeFilter] = React.useState<string>("ALL");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();

  const clientMap = new Map(clients.map((c) => [c.id, c]));
  const adminMap = new Map(admins.map((a) => [a.id, a]));

  const filtered = tasks.filter((t) => {
    const matchClient = clientFilter === "ALL" || t.clientId === clientFilter;
    const matchAdmin =
      assigneeFilter === "ALL" || t.assigneeId === assigneeFilter;
    return matchClient && matchAdmin;
  });

  const handleCreate = (formData: FormData) => {
    startTransition(async () => {
      const res = await createTaskAction(formData);
      if (res?.ok) setCreateOpen(false);
    });
  };

  const handleStatusChange = (taskId: string, status: TaskStatus) => {
    startTransition(async () => {
      await updateTaskStatusAction(taskId, status);
    });
  };

  const handleDelete = (taskId: string) => {
    startTransition(async () => {
      await deleteTaskAction(taskId);
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Tâches &amp; Production (ClickUp)
          </h1>
          <p className="text-sm text-muted-foreground">
            Suivi des livrables par projet et assignation aux 3 Co-Fondateurs.
          </p>
        </div>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button className="font-semibold">
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle Tâche
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Créer une Tâche</DialogTitle>
              <DialogDescription>
                Le Co-Fondateur assigné recevra une notification instantanée.
              </DialogDescription>
            </DialogHeader>
            <form action={handleCreate} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="task-title">Titre *</Label>
                <Input
                  id="task-title"
                  name="title"
                  placeholder="Ex: Intégrer la page Tarifs"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="task-desc">Description</Label>
                <Textarea id="task-desc" name="description" rows={2} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="task-client">Client / Projet *</Label>
                  <select
                    id="task-client"
                    name="clientId"
                    required
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  >
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.companyName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="task-assignee">Assigner à</Label>
                  <select
                    id="task-assignee"
                    name="assigneeId"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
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
                  <Label htmlFor="task-priority">Priorité</Label>
                  <select
                    id="task-priority"
                    name="priority"
                    defaultValue="MOYENNE"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  >
                    <option value="BASSE">Basse</option>
                    <option value="MOYENNE">Moyenne</option>
                    <option value="HAUTE">Haute</option>
                    <option value="URGENTE">Urgente</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="task-status">Colonne</Label>
                  <select
                    id="task-status"
                    name="status"
                    defaultValue="A_FAIRE"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  >
                    {COLUMNS.map((col) => (
                      <option key={col} value={col}>
                        {TASK_STATUS_META[col].label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="task-due">Échéance</Label>
                  <Input id="task-due" name="dueDate" type="date" />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Création..." : "Créer la tâche"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters & View Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Select value={clientFilter} onValueChange={setClientFilter}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filtrer par client" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tous les projets</SelectItem>
              {clients.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.companyName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Co-Fondateur" />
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
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1 w-fit">
          <Button
            variant={view === "kanban" ? "default" : "ghost"}
            size="sm"
            onClick={() => setView("kanban")}
            className="h-7 px-2.5 text-xs"
          >
            <Columns3 className="mr-1.5 h-3.5 w-3.5" />
            Kanban
          </Button>
          <Button
            variant={view === "list" ? "default" : "ghost"}
            size="sm"
            onClick={() => setView("list")}
            className="h-7 px-2.5 text-xs"
          >
            <List className="mr-1.5 h-3.5 w-3.5" />
            Liste
          </Button>
        </div>
      </div>

      {/* Kanban View */}
      {view === "kanban" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((col) => {
            const colTasks = filtered.filter((t) => t.status === col);
            const meta = TASK_STATUS_META[col];
            return (
              <div
                key={col}
                className={`flex flex-col rounded-xl border border-border border-t-4 ${meta.headerClass} bg-muted/30 p-3 space-y-3`}
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`} />
                    <h2 className="text-sm font-bold">{meta.label}</h2>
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
                      const client = clientMap.get(task.clientId);
                      const assignee = task.assigneeId
                        ? adminMap.get(task.assigneeId)
                        : null;
                      return (
                        <Card key={task.id} className="shadow-xs">
                          <CardContent className="p-3.5 space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <Badge
                                variant="outline"
                                className={`text-[10px] ${PRIORITY_META[task.priority].badgeClass}`}
                              >
                                {PRIORITY_META[task.priority].label}
                              </Badge>
                              <button
                                type="button"
                                onClick={() => handleDelete(task.id)}
                                className="text-muted-foreground hover:text-destructive"
                                aria-label="Supprimer tâche"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div>
                              <p className="text-sm font-semibold leading-snug">
                                {task.title}
                              </p>
                              {task.description && (
                                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                  {task.description}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground pt-1 border-t border-border">
                              <span className="font-medium text-foreground truncate max-w-[140px]">
                                {client?.companyName}
                              </span>
                              {task.dueDate && (
                                <span className="inline-flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  {new Date(task.dueDate).toLocaleDateString(
                                    "fr-FR",
                                    { day: "2-digit", month: "short" }
                                  )}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                                <User className="h-3 w-3 text-primary" />
                                {assignee ? assignee.name.split(" ")[0] : "—"}
                              </span>
                              <Select
                                value={task.status}
                                disabled={isPending}
                                onValueChange={(v) =>
                                  handleStatusChange(task.id, v as TaskStatus)
                                }
                              >
                                <SelectTrigger className="h-7 w-[125px] text-[11px]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {COLUMNS.map((c) => (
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
                            </div>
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
                  <TableHead>Client</TableHead>
                  <TableHead>Assigné</TableHead>
                  <TableHead>Priorité</TableHead>
                  <TableHead>Échéance</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((task) => {
                  const client = clientMap.get(task.clientId);
                  const assignee = task.assigneeId
                    ? adminMap.get(task.assigneeId)
                    : null;
                  return (
                    <TableRow key={task.id}>
                      <TableCell className="font-medium">{task.title}</TableCell>
                      <TableCell className="text-sm">
                        {client?.companyName}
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
                      <TableCell className="text-sm">
                        {task.dueDate
                          ? new Date(task.dueDate).toLocaleDateString("fr-FR")
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <Select
                          value={task.status}
                          disabled={isPending}
                          onValueChange={(v) =>
                            handleStatusChange(task.id, v as TaskStatus)
                          }
                        >
                          <SelectTrigger className="h-8 w-[140px] text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {COLUMNS.map((c) => (
                              <SelectItem key={c} value={c} className="text-xs">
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
                          onClick={() => handleDelete(task.id)}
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
    </div>
  );
}

