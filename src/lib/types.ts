export type Role = "SUPER_ADMIN" | "COMMERCIAL";

export type ClientStatus =
  | "PROSPECT"
  | "INTERESSE"
  | "RDV_FIXE"
  | "DEVIS_ENVOYE"
  | "SIGNE_PAYE"
  | "REFUSE";

export type TaskStatus = "A_FAIRE" | "EN_COURS" | "EN_REVISION" | "TERMINE";

export type TaskCategory =
  | "SITE_WEB"
  | "POSTS"
  | "ADS"
  | "VIDEO"
  | "BRANDING"
  | "AUTRE";

export type Priority = "BASSE" | "MOYENNE" | "HAUTE" | "URGENTE";

export type CommissionType = "PERCENTAGE" | "FIXED";

export type CommissionStatus = "PENDING" | "PAID";

export type MeetingType = "CALL" | "MEET" | "IN_PERSON";

export type AssetFileType =
  | "LOGO"
  | "CHARTE"
  | "PHOTOS"
  | "VIDEO"
  | "PDF"
  | "DEVIS"
  | "CONTRACT"
  | "OTHER";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string | null;
  role: Role;
  commissionType: CommissionType;
  commissionValue: number;
  createdAt: string;
  updatedAt: string;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  commissionType: CommissionType;
  commissionValue: number;
}

export interface ClientRecord {
  id: string;
  companyName: string;
  contactName: string | null;
  phone: string;
  email: string | null;
  city: string | null;
  serviceNeeded: string | null;
  dealAmount: number;
  status: ClientStatus;
  driveFolderId: string | null;
  driveFolderUrl: string | null;
  figmaUrl: string | null;
  websiteUrl: string | null;
  socialUrl?: string | null;
  brandColors?: string[];
  brandFonts?: string | null;
  brandGuideUrl?: string | null;
  brief?: string | null;
  notes: string | null;
  commercialId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClientAssetRecord {
  id: string;
  name: string;
  fileType: AssetFileType;
  driveFileId: string | null;
  fileUrl: string;
  clientId: string;
  createdAt: string;
}

export interface AppointmentRecord {
  id: string;
  title: string;
  date: string;
  meetingType: MeetingType;
  notes: string | null;
  completed: boolean;
  clientId: string;
  assignedAdminId: string;
  createdAt: string;
}

export interface TaskRecord {
  id: string;
  title: string;
  description: string | null;
  category?: TaskCategory;
  status: TaskStatus;
  priority: Priority;
  dueDate: string | null;
  clientId: string;
  assigneeId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CommissionRecord {
  id: string;
  amount: number;
  status: CommissionStatus;
  paidAt: string | null;
  clientId: string;
  commercialId: string;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  title: string;
  message: string;
  read: boolean;
  link: string | null;
  userId: string;
  createdAt: string;
}

export interface DemoDatabase {
  users: UserRecord[];
  clients: ClientRecord[];
  assets: ClientAssetRecord[];
  appointments: AppointmentRecord[];
  tasks: TaskRecord[];
  commissions: CommissionRecord[];
  notifications: NotificationRecord[];
}

export const CLIENT_STATUS_META: Record<
  ClientStatus,
  { label: string; badgeClass: string }
> = {
  PROSPECT: {
    label: "Prospect",
    badgeClass:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  },
  INTERESSE: {
    label: "Intéressé",
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
  },
  RDV_FIXE: {
    label: "RDV Fixé",
    badgeClass:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800",
  },
  DEVIS_ENVOYE: {
    label: "Devis Envoyé",
    badgeClass:
      "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800",
  },
  SIGNE_PAYE: {
    label: "Signé / Payé",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
  },
  REFUSE: {
    label: "Refusé",
    badgeClass:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800",
  },
};

export const TASK_STATUS_META: Record<
  TaskStatus,
  { label: string; dotClass: string; headerClass: string }
> = {
  A_FAIRE: {
    label: "À faire",
    dotClass: "bg-slate-400",
    headerClass: "border-t-slate-400",
  },
  EN_COURS: {
    label: "En cours",
    dotClass: "bg-blue-500",
    headerClass: "border-t-blue-500",
  },
  EN_REVISION: {
    label: "En révision",
    dotClass: "bg-amber-500",
    headerClass: "border-t-amber-500",
  },
  TERMINE: {
    label: "Terminé",
    dotClass: "bg-emerald-500",
    headerClass: "border-t-emerald-500",
  },
};

export const TASK_CATEGORY_META: Record<
  TaskCategory,
  { label: string; badgeClass: string }
> = {
  SITE_WEB: {
    label: "Site Web",
    badgeClass:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800",
  },
  POSTS: {
    label: "Posts / Social",
    badgeClass:
      "bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/50 dark:text-pink-300 dark:border-pink-800",
  },
  ADS: {
    label: "Ads / Media Buying",
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
  },
  VIDEO: {
    label: "Vidéo / Reels",
    badgeClass:
      "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800",
  },
  BRANDING: {
    label: "Branding / Charte",
    badgeClass:
      "bg-lime-50 text-lime-800 border-lime-300 dark:bg-lime-950/50 dark:text-lime-300 dark:border-lime-800",
  },
  AUTRE: {
    label: "Autre",
    badgeClass:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300",
  },
};

export const ASSET_TYPE_META: Record<
  AssetFileType,
  { label: string; badgeClass: string }
> = {
  PHOTOS: {
    label: "Photos",
    badgeClass:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300",
  },
  VIDEO: {
    label: "Vidéo",
    badgeClass:
      "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300",
  },
  LOGO: {
    label: "Logo",
    badgeClass:
      "bg-lime-50 text-lime-800 border-lime-300 dark:bg-lime-950/50 dark:text-lime-300",
  },
  CHARTE: {
    label: "Charte Graphique",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300",
  },
  PDF: {
    label: "Document PDF",
    badgeClass:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300",
  },
  DEVIS: {
    label: "Devis",
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300",
  },
  CONTRACT: {
    label: "Contrat",
    badgeClass:
      "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300",
  },
  OTHER: {
    label: "Autre",
    badgeClass:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300",
  },
};

export const PRIORITY_META: Record<
  Priority,
  { label: string; badgeClass: string }
> = {
  BASSE: {
    label: "Basse",
    badgeClass:
      "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300",
  },
  MOYENNE: {
    label: "Moyenne",
    badgeClass:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300",
  },
  HAUTE: {
    label: "Haute",
    badgeClass:
      "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300",
  },
  URGENTE: {
    label: "Urgente",
    badgeClass:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300",
  },
};

export const MEETING_TYPE_LABELS: Record<MeetingType, string> = {
  CALL: "Appel Téléphonique",
  MEET: "Google Meet",
  IN_PERSON: "Visite sur place",
};

export function formatMAD(amount: number): string {
  return (
    new Intl.NumberFormat("fr-MA", {
      maximumFractionDigits: 0,
    }).format(amount) + " MAD"
  );
}

export function getWhatsAppUrl(phone: string, companyName?: string): string {
  const digits = phone.replace(/[^0-9]/g, "");
  const normalized = digits.startsWith("0") ? `212${digits.slice(1)}` : digits;
  const text = companyName
    ? `?text=${encodeURIComponent(`Bonjour, c'est l'équipe Presto Illico concernant votre projet ${companyName}.`)}`
    : "";
  return `https://wa.me/${normalized}${text}`;
}

export function isStaleLead(
  client: ClientRecord,
  appointments: AppointmentRecord[]
): boolean {
  if (client.status !== "INTERESSE") return false;
  const hasRdv = appointments.some((a) => a.clientId === client.id);
  if (hasRdv) return false;
  const ageMs = Date.now() - new Date(client.createdAt).getTime();
  return ageMs > 3 * 24 * 60 * 60 * 1000;
}
