"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  encodeSession,
  getCurrentUser,
  SESSION_COOKIE,
} from "@/lib/auth";
import {
  generateId,
  readDemoDb,
  resetDemoDb,
  writeDemoDb,
} from "@/lib/demo-store";
import type {
  AssetFileType,
  ClientStatus,
  CommissionType,
  MeetingType,
  Priority,
  TaskCategory,
  TaskStatus,
} from "@/lib/types";
import { formatMAD } from "@/lib/types";

function revalidateAll() {
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  revalidatePath("/commercial", "layout");
}

function makeDriveFolder(companyName: string) {
  const slug = companyName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  const id = `drv_${slug.toLowerCase()}_${Date.now().toString(36)}`;
  return {
    driveFolderId: id,
    driveFolderUrl: `https://drive.google.com/drive/folders/PrestoIllico_Clients_${slug}`,
  };
}

// ==========================================
// AUTHENTICATION ACTIONS
// ==========================================

export async function loginWithCredentials(formData: FormData) {
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") || "");

  const db = readDemoDb();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === email && u.password === password
  );

  if (!user) {
    return { error: "Email ou mot de passe incorrect." };
  }

  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE,
    encodeSession({ userId: user.id, role: user.role }),
    {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    }
  );

  redirect(user.role === "SUPER_ADMIN" ? "/admin" : "/commercial");
}

export async function quickDemoLogin(userId: string) {
  const db = readDemoDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) return { error: "Utilisateur introuvable." };

  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE,
    encodeSession({ userId: user.id, role: user.role }),
    {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    }
  );

  redirect(user.role === "SUPER_ADMIN" ? "/admin" : "/commercial");
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/login");
}

export async function resetDemoDataAction() {
  resetDemoDb();
  revalidateAll();
  return { ok: true };
}

// ==========================================
// CLIENTS / LEADS & DATA ROOM ACTIONS
// ==========================================

export async function createClientAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return { error: "Non authentifié." };

  const companyName = String(formData.get("companyName") || "").trim();
  const contactName = String(formData.get("contactName") || "").trim() || null;
  const phone = String(formData.get("phone") || "").trim();
  const email = String(formData.get("email") || "").trim() || null;
  const city = String(formData.get("city") || "").trim() || null;
  const serviceNeeded =
    String(formData.get("serviceNeeded") || "").trim() || null;
  const dealAmount = Number(formData.get("dealAmount") || 0) || 0;
  const notes = String(formData.get("notes") || "").trim() || null;
  const statusInput = (String(formData.get("status") || "PROSPECT") ||
    "PROSPECT") as ClientStatus;

  if (!companyName || !phone) {
    return { error: "Le nom de l'entreprise et le téléphone sont obligatoires." };
  }

  const db = readDemoDb();
  const requestedCommercialId = String(formData.get("commercialId") || "");
  const commercialId =
    user.role === "COMMERCIAL"
      ? user.id
      : requestedCommercialId ||
        db.users.find((u) => u.role === "COMMERCIAL")?.id ||
        user.id;

  // Commercials cannot create a client directly as SIGNE_PAYE
  const status: ClientStatus =
    user.role === "COMMERCIAL" && statusInput === "SIGNE_PAYE"
      ? "PROSPECT"
      : statusInput;

  const now = new Date().toISOString();
  const drive =
    user.role === "SUPER_ADMIN"
      ? makeDriveFolder(companyName)
      : { driveFolderId: null, driveFolderUrl: null };

  const newClient = {
    id: generateId("cli"),
    companyName,
    contactName,
    phone,
    email,
    city,
    serviceNeeded,
    dealAmount,
    status,
    driveFolderId: drive.driveFolderId,
    driveFolderUrl: drive.driveFolderUrl,
    figmaUrl: null,
    websiteUrl: null,
    notes,
    commercialId,
    createdAt: now,
    updatedAt: now,
  };

  db.clients.unshift(newClient);

  // Notify Co-Founders when a Commercial adds a new lead
  if (user.role === "COMMERCIAL") {
    const admins = db.users.filter((u) => u.role === "SUPER_ADMIN");
    for (const admin of admins) {
      db.notifications.unshift({
        id: generateId("ntf"),
        title: "Nouveau prospect ajouté",
        message: `${user.name} a ajouté ${companyName} (${serviceNeeded || "Nouveau besoin"}).`,
        read: false,
        link: "/admin/clients",
        userId: admin.id,
        createdAt: now,
      });
    }
  }

  writeDemoDb(db);
  revalidateAll();
  return { ok: true, clientId: newClient.id };
}

export async function updateClientStatusAction(input: {
  clientId: string;
  status: ClientStatus;
  dealAmount?: number;
}) {
  const user = await getCurrentUser();
  if (!user) return { error: "Non authentifié." };

  const db = readDemoDb();
  const client = db.clients.find((c) => c.id === input.clientId);
  if (!client) return { error: "Client introuvable." };

  if (user.role === "COMMERCIAL") {
    if (client.commercialId !== user.id) {
      return { error: "Accès refusé à ce prospect." };
    }
    if (input.status === "SIGNE_PAYE") {
      return {
        error:
          "Seul un Co-Fondateur peut valider le statut Signé / Payé et déclencher la commission.",
      };
    }
  }

  const now = new Date().toISOString();
  client.status = input.status;
  if (typeof input.dealAmount === "number" && !Number.isNaN(input.dealAmount)) {
    client.dealAmount = input.dealAmount;
  }
  client.updatedAt = now;

  // Trigger automated Google Drive folder + Commission Engine on SIGNE_PAYE
  if (user.role === "SUPER_ADMIN" && input.status === "SIGNE_PAYE") {
    if (!client.driveFolderUrl) {
      const drive = makeDriveFolder(client.companyName);
      client.driveFolderId = drive.driveFolderId;
      client.driveFolderUrl = drive.driveFolderUrl;
    }

    const commercial = db.users.find((u) => u.id === client.commercialId);
    if (commercial && commercial.role === "COMMERCIAL") {
      const calculatedAmount =
        commercial.commissionType === "PERCENTAGE"
          ? Math.round((client.dealAmount * commercial.commissionValue) / 100)
          : commercial.commissionValue;

      const existingCommission = db.commissions.find(
        (c) => c.clientId === client.id
      );
      if (existingCommission) {
        if (existingCommission.status === "PENDING") {
          existingCommission.amount = calculatedAmount;
        }
      } else {
        db.commissions.unshift({
          id: generateId("com"),
          amount: calculatedAmount,
          status: "PENDING",
          paidAt: null,
          clientId: client.id,
          commercialId: commercial.id,
          createdAt: now,
        });
      }

      db.notifications.unshift({
        id: generateId("ntf"),
        title: "Deal Signé / Payé 🎉",
        message: `${client.companyName} (${formatMAD(client.dealAmount)}) validé ! Commission générée : ${formatMAD(calculatedAmount)}.`,
        read: false,
        link: "/commercial/commissions",
        userId: commercial.id,
        createdAt: now,
      });
    }
  }

  writeDemoDb(db);
  revalidateAll();
  return { ok: true };
}

export async function updateClientDataRoomAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return { error: "Réservé aux Co-Fondateurs." };
  }

  const clientId = String(formData.get("clientId") || "");
  const db = readDemoDb();
  const client = db.clients.find((c) => c.id === clientId);
  if (!client) return { error: "Client introuvable." };

  client.driveFolderUrl =
    String(formData.get("driveFolderUrl") || "").trim() || client.driveFolderUrl;
  client.figmaUrl = String(formData.get("figmaUrl") || "").trim() || null;
  client.websiteUrl = String(formData.get("websiteUrl") || "").trim() || null;
  client.notes = String(formData.get("notes") || "").trim() || null;
  const dealAmount = Number(formData.get("dealAmount"));
  if (!Number.isNaN(dealAmount) && dealAmount >= 0) {
    client.dealAmount = dealAmount;
  }
  client.updatedAt = new Date().toISOString();

  writeDemoDb(db);
  revalidateAll();
  return { ok: true };
}

export async function updateClientBrandAndBriefAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return { error: "Réservé aux Co-Fondateurs." };
  }

  const clientId = String(formData.get("clientId") || "");
  const db = readDemoDb();
  const client = db.clients.find((c) => c.id === clientId);
  if (!client) return { error: "Client introuvable." };

  if (formData.has("brandColors")) {
    const rawColors = String(formData.get("brandColors") || "");
    client.brandColors = rawColors
      .split(",")
      .map((s) => s.trim())
      .filter((s) => /^#[0-9A-Fa-f]{3,8}$/.test(s));
  }
  if (formData.has("brandFonts")) {
    client.brandFonts = String(formData.get("brandFonts") || "").trim() || null;
  }
  if (formData.has("brandGuideUrl")) {
    client.brandGuideUrl =
      String(formData.get("brandGuideUrl") || "").trim() || null;
  }
  if (formData.has("brief")) {
    client.brief = String(formData.get("brief") || "").trim() || null;
  }
  if (formData.has("socialUrl")) {
    client.socialUrl = String(formData.get("socialUrl") || "").trim() || null;
  }
  if (formData.has("figmaUrl")) {
    client.figmaUrl = String(formData.get("figmaUrl") || "").trim() || null;
  }
  if (formData.has("websiteUrl")) {
    client.websiteUrl = String(formData.get("websiteUrl") || "").trim() || null;
  }
  if (formData.has("driveFolderUrl")) {
    client.driveFolderUrl =
      String(formData.get("driveFolderUrl") || "").trim() ||
      client.driveFolderUrl;
  }
  if (formData.has("notes")) {
    client.notes = String(formData.get("notes") || "").trim() || null;
  }

  client.updatedAt = new Date().toISOString();
  writeDemoDb(db);
  revalidateAll();
  return { ok: true };
}

export async function createDriveFolderAction(clientId: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return { error: "Réservé aux Co-Fondateurs." };
  }

  const db = readDemoDb();
  const client = db.clients.find((c) => c.id === clientId);
  if (!client) return { error: "Client introuvable." };

  const drive = makeDriveFolder(client.companyName);
  client.driveFolderId = drive.driveFolderId;
  client.driveFolderUrl = drive.driveFolderUrl;
  client.updatedAt = new Date().toISOString();

  writeDemoDb(db);
  revalidateAll();
  return { ok: true, driveFolderUrl: drive.driveFolderUrl };
}

export async function addClientAssetAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return { error: "Réservé aux Co-Fondateurs." };
  }

  const clientId = String(formData.get("clientId") || "");
  const name = String(formData.get("name") || "").trim();
  const fileType = (String(formData.get("fileType") || "PDF") ||
    "PDF") as AssetFileType;
  const rawUrl = String(formData.get("fileUrl") || "").trim();

  if (!clientId || !name) {
    return { error: "Nom du fichier requis." };
  }

  const db = readDemoDb();
  const client = db.clients.find((c) => c.id === clientId);
  if (!client) return { error: "Client introuvable." };

  if (!client.driveFolderUrl) {
    const drive = makeDriveFolder(client.companyName);
    client.driveFolderId = drive.driveFolderId;
    client.driveFolderUrl = drive.driveFolderUrl;
  }

  const assetId = generateId("ast");
  db.assets.unshift({
    id: assetId,
    name,
    fileType,
    driveFileId: `drv_file_${assetId}`,
    fileUrl:
      rawUrl ||
      `https://drive.google.com/file/d/${assetId}/view`,
    clientId,
    createdAt: new Date().toISOString(),
  });

  writeDemoDb(db);
  revalidateAll();
  return { ok: true };
}

export async function deleteClientAssetAction(assetId: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return { error: "Réservé aux Co-Fondateurs." };
  }

  const db = readDemoDb();
  db.assets = db.assets.filter((a) => a.id !== assetId);
  writeDemoDb(db);
  revalidateAll();
  return { ok: true };
}

// ==========================================
// TASKS (CLICKUP-STYLE KANBAN) — SUPER ADMIN
// ==========================================

export async function createTaskAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return { error: "Réservé aux Co-Fondateurs." };
  }

  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim() || null;
  const clientId = String(formData.get("clientId") || "");
  const assigneeId = String(formData.get("assigneeId") || "") || null;
  const priority = (String(formData.get("priority") || "MOYENNE") ||
    "MOYENNE") as Priority;
  const category = (String(formData.get("category") || "SITE_WEB") ||
    "SITE_WEB") as TaskCategory;
  const status = (String(formData.get("status") || "A_FAIRE") ||
    "A_FAIRE") as TaskStatus;
  const dueDateRaw = String(formData.get("dueDate") || "").trim();

  if (!title || !clientId) {
    return { error: "Le titre et le client sont obligatoires." };
  }

  const db = readDemoDb();
  const client = db.clients.find((c) => c.id === clientId);
  if (!client) return { error: "Client introuvable." };

  const now = new Date().toISOString();
  db.tasks.unshift({
    id: generateId("tsk"),
    title,
    description,
    category,
    status,
    priority,
    dueDate: dueDateRaw ? new Date(dueDateRaw).toISOString() : null,
    clientId,
    assigneeId,
    createdAt: now,
    updatedAt: now,
  });

  if (assigneeId) {
    db.notifications.unshift({
      id: generateId("ntf"),
      title: "Nouvelle tâche assignée",
      message: `${user.name} vous a assigné « ${title} » (${client.companyName}).`,
      read: false,
      link: "/admin/tasks",
      userId: assigneeId,
      createdAt: now,
    });
  }

  writeDemoDb(db);
  revalidateAll();
  return { ok: true };
}

export async function updateTaskStatusAction(
  taskId: string,
  status: TaskStatus
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return { error: "Réservé aux Co-Fondateurs." };
  }

  const db = readDemoDb();
  const task = db.tasks.find((t) => t.id === taskId);
  if (!task) return { error: "Tâche introuvable." };

  task.status = status;
  task.updatedAt = new Date().toISOString();
  writeDemoDb(db);
  revalidateAll();
  return { ok: true };
}

export async function deleteTaskAction(taskId: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return { error: "Réservé aux Co-Fondateurs." };
  }

  const db = readDemoDb();
  db.tasks = db.tasks.filter((t) => t.id !== taskId);
  writeDemoDb(db);
  revalidateAll();
  return { ok: true };
}

// ==========================================
// APPOINTMENTS (RDV)
// ==========================================

export async function createAppointmentAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return { error: "Non authentifié." };

  const title = String(formData.get("title") || "").trim();
  const clientId = String(formData.get("clientId") || "");
  const assignedAdminId = String(formData.get("assignedAdminId") || "");
  const dateRaw = String(formData.get("date") || "");
  const meetingType = (String(formData.get("meetingType") || "CALL") ||
    "CALL") as MeetingType;
  const notes = String(formData.get("notes") || "").trim() || null;

  if (!title || !clientId || !assignedAdminId || !dateRaw) {
    return { error: "Veuillez remplir tous les champs obligatoires du RDV." };
  }

  const db = readDemoDb();
  const client = db.clients.find((c) => c.id === clientId);
  if (!client) return { error: "Client introuvable." };

  if (user.role === "COMMERCIAL" && client.commercialId !== user.id) {
    return { error: "Vous ne pouvez planifier un RDV que pour vos propres leads." };
  }

  const assignedAdmin = db.users.find(
    (u) => u.id === assignedAdminId && u.role === "SUPER_ADMIN"
  );
  if (!assignedAdmin) return { error: "Co-Fondateur assigné introuvable." };

  const now = new Date().toISOString();
  db.appointments.unshift({
    id: generateId("rdv"),
    title,
    date: new Date(dateRaw).toISOString(),
    meetingType,
    notes,
    completed: false,
    clientId,
    assignedAdminId,
    createdAt: now,
  });

  // Automatically advance client to RDV_FIXE if earlier in funnel
  if (client.status === "PROSPECT" || client.status === "INTERESSE") {
    client.status = "RDV_FIXE";
    client.updatedAt = now;
  }

  // Notify assigned Co-Founder and all other Co-Founders
  const admins = db.users.filter((u) => u.role === "SUPER_ADMIN");
  for (const admin of admins) {
    const isAssigned = admin.id === assignedAdminId;
    db.notifications.unshift({
      id: generateId("ntf"),
      title: isAssigned ? "Nouveau RDV assigné à vous" : "Nouveau RDV planifié",
      message: `${user.name} a réservé « ${title} » (${client.companyName}) pour ${assignedAdmin.name}.`,
      read: false,
      link: "/admin/appointments",
      userId: admin.id,
      createdAt: now,
    });
  }

  writeDemoDb(db);
  revalidateAll();
  return { ok: true };
}

export async function toggleAppointmentCompleteAction(appointmentId: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return { error: "Réservé aux Co-Fondateurs." };
  }

  const db = readDemoDb();
  const rdv = db.appointments.find((a) => a.id === appointmentId);
  if (!rdv) return { error: "RDV introuvable." };

  rdv.completed = !rdv.completed;
  writeDemoDb(db);
  revalidateAll();
  return { ok: true };
}

// ==========================================
// COMMISSIONS & TEAM RULES — SUPER ADMIN
// ==========================================

export async function markCommissionPaidAction(commissionId: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return { error: "Réservé aux Co-Fondateurs." };
  }

  const db = readDemoDb();
  const commission = db.commissions.find((c) => c.id === commissionId);
  if (!commission) return { error: "Commission introuvable." };

  const now = new Date().toISOString();
  commission.status = "PAID";
  commission.paidAt = now;

  const client = db.clients.find((c) => c.id === commission.clientId);
  db.notifications.unshift({
    id: generateId("ntf"),
    title: "Commission payée 💸",
    message: `Votre commission de ${formatMAD(commission.amount)} pour ${client?.companyName || "un client"} a été marquée comme payée.`,
    read: false,
    link: "/commercial/commissions",
    userId: commission.commercialId,
    createdAt: now,
  });

  writeDemoDb(db);
  revalidateAll();
  return { ok: true };
}

export async function updateCommercialRuleAction(input: {
  userId: string;
  commissionType: CommissionType;
  commissionValue: number;
}) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return { error: "Réservé aux Co-Fondateurs." };
  }

  const db = readDemoDb();
  const commercial = db.users.find(
    (u) => u.id === input.userId && u.role === "COMMERCIAL"
  );
  if (!commercial) return { error: "Commercial introuvable." };

  commercial.commissionType = input.commissionType;
  commercial.commissionValue = Math.max(0, input.commissionValue);
  commercial.updatedAt = new Date().toISOString();

  writeDemoDb(db);
  revalidateAll();
  return { ok: true };
}

// ==========================================
// NOTIFICATIONS
// ==========================================

export async function markNotificationReadAction(notificationId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: "Non authentifié." };

  const db = readDemoDb();
  const notif = db.notifications.find(
    (n) => n.id === notificationId && n.userId === user.id
  );
  if (notif) {
    notif.read = true;
    writeDemoDb(db);
    revalidateAll();
  }
  return { ok: true };
}

export async function markAllNotificationsReadAction() {
  const user = await getCurrentUser();
  if (!user) return { error: "Non authentifié." };

  const db = readDemoDb();
  for (const n of db.notifications) {
    if (n.userId === user.id) n.read = true;
  }
  writeDemoDb(db);
  revalidateAll();
  return { ok: true };
}

