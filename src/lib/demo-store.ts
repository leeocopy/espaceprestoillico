import os from "os";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import type { DemoDatabase, SafeUser, UserRecord } from "./types";

const IS_VERCEL = process.env.VERCEL === "1";
const DATA_FILE = IS_VERCEL
  ? path.join(os.tmpdir(), "presto-demo-data.json")
  : path.join(process.cwd(), ".demo-data.json");

const globalForDemo = globalThis as unknown as {
  __prestoDemoDb?: DemoDatabase;
};

export function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
}

function createInitialDemoData(): DemoDatabase {
  const now = Date.now();
  const daysAgo = (d: number) => new Date(now - d * 86400000).toISOString();
  const daysFromNow = (d: number) => new Date(now + d * 86400000).toISOString();

  const users: UserRecord[] = [
    {
      id: "usr_abdelghafour",
      name: "Abdelghafour",
      email: "abdelghafour@prestoillico.com",
      password: "PrestoAdmin2025!",
      phone: "+212661000001",
      role: "SUPER_ADMIN",
      commissionType: "PERCENTAGE",
      commissionValue: 0,
      createdAt: daysAgo(90),
      updatedAt: daysAgo(1),
    },
    {
      id: "usr_nourdine",
      name: "Nourdine",
      email: "nourdine@prestoillico.com",
      password: "PrestoAdmin2025!",
      phone: "+212661000002",
      role: "SUPER_ADMIN",
      commissionType: "PERCENTAGE",
      commissionValue: 0,
      createdAt: daysAgo(90),
      updatedAt: daysAgo(1),
    },
    {
      id: "usr_otman",
      name: "Otman",
      email: "otman@prestoillico.com",
      password: "PrestoAdmin2025!",
      phone: "+212661000003",
      role: "SUPER_ADMIN",
      commissionType: "PERCENTAGE",
      commissionValue: 0,
      createdAt: daysAgo(90),
      updatedAt: daysAgo(1),
    },
    {
      id: "usr_salma",
      name: "Salma Berrada",
      email: "salma@prestoillico.com",
      password: "PrestoSales2025!",
      phone: "+212662100001",
      role: "COMMERCIAL",
      commissionType: "PERCENTAGE",
      commissionValue: 10,
      createdAt: daysAgo(45),
      updatedAt: daysAgo(1),
    },
    {
      id: "usr_mehdi",
      name: "Mehdi Alaoui",
      email: "mehdi@prestoillico.com",
      password: "PrestoSales2025!",
      phone: "+212662100002",
      role: "COMMERCIAL",
      commissionType: "FIXED",
      commissionValue: 1500,
      createdAt: daysAgo(30),
      updatedAt: daysAgo(1),
    },
  ];

  const clients = [
    {
      id: "cli_atlas",
      companyName: "Maison Atlas Immo",
      contactName: "Nadia Chraibi",
      phone: "+212661234567",
      email: "nadia@maisonatlas.ma",
      city: "Casablanca",
      serviceNeeded: "Site Web Vitrine Premium + SEO Local",
      dealAmount: 25000,
      status: "SIGNE_PAYE" as const,
      driveFolderId: "drv_maison_atlas",
      driveFolderUrl: "https://drive.google.com/drive/folders/PrestoIllico_Maison_Atlas_Immo",
      figmaUrl: "https://www.figma.com/design/maison-atlas-immo",
      websiteUrl: "https://staging.maisonatlas.prestoillico.com",
      socialUrl: "https://instagram.com/maisonatlasimmo",
      brandColors: ["#1A2E35", "#C8A96A", "#F7F5F0", "#111111"],
      brandFonts: "Playfair Display (Titres) · Inter (Texte)",
      brandGuideUrl: "https://drive.google.com/file/d/charte-maison-atlas/view",
      brief:
        "Positionnement immobilier haut standing à Casablanca (Anfa & Californie). Besoins : Site vitrine multilingue FR/EN, 12 posts Instagram/mois, campagnes Meta Ads génération de leads acheteurs diaspora.",
      notes: "Client très réactif. Livraison prévue fin du mois.",
      commercialId: "usr_salma",
      createdAt: daysAgo(18),
      updatedAt: daysAgo(2),
    },
    {
      id: "cli_anfa",
      companyName: "Clinique Dentaire Anfa",
      contactName: "Dr. Omar Filali",
      phone: "+212661987654",
      email: "contact@clinique-anfa.ma",
      city: "Casablanca",
      serviceNeeded: "Site Web + Prise de RDV en ligne + Branding",
      dealAmount: 18000,
      status: "SIGNE_PAYE" as const,
      driveFolderId: "drv_clinique_anfa",
      driveFolderUrl: "https://drive.google.com/drive/folders/PrestoIllico_Clinique_Dentaire_Anfa",
      figmaUrl: "https://www.figma.com/design/clinique-anfa",
      websiteUrl: null,
      notes: "Pack complet validé avec acompte de 50% reçu.",
      commercialId: "usr_mehdi",
      createdAt: daysAgo(10),
      updatedAt: daysAgo(1),
    },
    {
      id: "cli_bistro",
      companyName: "Bistro Le Comptoir",
      contactName: "Hicham Mansouri",
      phone: "+212663456789",
      email: "hicham@lecomptoir.ma",
      city: "Rabat",
      serviceNeeded: "Site Restaurant + Menu QR + Meta Ads",
      dealAmount: 12000,
      status: "DEVIS_ENVOYE" as const,
      driveFolderId: "drv_bistro_comptoir",
      driveFolderUrl: "https://drive.google.com/drive/folders/PrestoIllico_Bistro_Le_Comptoir",
      figmaUrl: null,
      websiteUrl: null,
      notes: "Devis envoyé, relance prévue cette semaine.",
      commercialId: "usr_salma",
      createdAt: daysAgo(7),
      updatedAt: daysAgo(1),
    },
    {
      id: "cli_riad",
      companyName: "Riad Zitoun Luxury",
      contactName: "Claire Moreau",
      phone: "+212664567890",
      email: "claire@riadzitoun.com",
      city: "Marrakech",
      serviceNeeded: "Site E-Réservation Directe Multilingue",
      dealAmount: 30000,
      status: "RDV_FIXE" as const,
      driveFolderId: "drv_riad_zitoun",
      driveFolderUrl: "https://drive.google.com/drive/folders/PrestoIllico_Riad_Zitoun_Luxury",
      figmaUrl: "https://www.figma.com/design/riad-zitoun-hotel",
      websiteUrl: "https://preview.riadzitoun.prestoillico.com",
      socialUrl: "https://instagram.com/riadzitounluxury",
      brandColors: ["#2C3E2D", "#D4A373", "#FAF6F0", "#1C1B19"],
      brandFonts: "Cormorant Garamond (Titres) · Montserrat (Interface)",
      brandGuideUrl: "https://drive.google.com/file/d/charte-riad-zitoun/view",
      brief:
        "Hôtel / Riad 14 suites à Marrakech. Objectifs : 1) Site web avec moteur de réservation directe (FR/EN/ES), 2) Pack 16 posts + 4 Reels/mois (shooting fourni sur Drive), 3) Campagnes Google Ads & Meta Ads Europe/UK.",
      notes: "Souhaite réduire sa dépendance à Booking.com.",
      commercialId: "usr_mehdi",
      createdAt: daysAgo(3),
      updatedAt: daysAgo(1),
    },
    {
      id: "cli_bennani",
      companyName: "Cabinet Juridique Bennani",
      contactName: "Me. Rachid Bennani",
      phone: "+212665678901",
      email: "r.bennani@cabinet-bennani.ma",
      city: "Tanger",
      serviceNeeded: "Refonte Site Institutionnel + LinkedIn Ads",
      dealAmount: 15000,
      status: "INTERESSE" as const,
      driveFolderId: null,
      driveFolderUrl: null,
      figmaUrl: null,
      websiteUrl: null,
      notes: "Très intéressé lors du premier appel, à relancer pour fixer un RDV.",
      commercialId: "usr_salma",
      createdAt: daysAgo(5),
      updatedAt: daysAgo(5),
    },
    {
      id: "cli_optique",
      companyName: "Optique Vision Plus",
      contactName: "Sanaa Kabbaj",
      phone: "+212666789012",
      email: "sanaa@visionplus.ma",
      city: "Fès",
      serviceNeeded: "Boutique E-commerce Lunetterie",
      dealAmount: 8500,
      status: "PROSPECT" as const,
      driveFolderId: null,
      driveFolderUrl: null,
      figmaUrl: null,
      websiteUrl: null,
      notes: "Lead entrant via Instagram.",
      commercialId: "usr_mehdi",
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
  ];

  const assets = [
    {
      id: "ast_1",
      name: "Logo_Maison_Atlas_HD.svg",
      fileType: "LOGO" as const,
      driveFileId: "drv_file_1",
      fileUrl: "https://drive.google.com/file/d/logo-maison-atlas/view",
      clientId: "cli_atlas",
      createdAt: daysAgo(15),
    },
    {
      id: "ast_2",
      name: "Devis_Signe_MaisonAtlas.pdf",
      fileType: "DEVIS" as const,
      driveFileId: "drv_file_2",
      fileUrl: "https://drive.google.com/file/d/devis-maison-atlas/view",
      clientId: "cli_atlas",
      createdAt: daysAgo(14),
    },
    {
      id: "ast_3",
      name: "Cahier_des_Charges_Anfa.pdf",
      fileType: "PDF" as const,
      driveFileId: "drv_file_3",
      fileUrl: "https://drive.google.com/file/d/cdc-clinique-anfa/view",
      clientId: "cli_anfa",
      createdAt: daysAgo(8),
    },
    {
      id: "ast_4",
      name: "Charte_Graphique_Riad_Zitoun_2026.pdf",
      fileType: "CHARTE" as const,
      driveFileId: "drv_file_4",
      fileUrl: "https://drive.google.com/file/d/charte-riad-zitoun/view",
      clientId: "cli_riad",
      createdAt: daysAgo(2),
    },
    {
      id: "ast_5",
      name: "Shooting_Suites_Piscine_HD (48 photos)",
      fileType: "PHOTOS" as const,
      driveFileId: "drv_file_5",
      fileUrl: "https://drive.google.com/drive/folders/photos-riad-zitoun",
      clientId: "cli_riad",
      createdAt: daysAgo(2),
    },
    {
      id: "ast_6",
      name: "Rushs_Drone_Terrasse_4K.mp4",
      fileType: "VIDEO" as const,
      driveFileId: "drv_file_6",
      fileUrl: "https://drive.google.com/file/d/video-drone-riad-zitoun/view",
      clientId: "cli_riad",
      createdAt: daysAgo(1),
    },
    {
      id: "ast_7",
      name: "Logo_Riad_Zitoun_Vector.svg",
      fileType: "LOGO" as const,
      driveFileId: "drv_file_7",
      fileUrl: "https://drive.google.com/file/d/logo-riad-zitoun/view",
      clientId: "cli_riad",
      createdAt: daysAgo(2),
    },
  ];

  const appointments = [
    {
      id: "rdv_1",
      title: "Démo maquette & validation devis — Riad Zitoun",
      date: daysFromNow(1),
      meetingType: "MEET" as const,
      notes: "Présenter 2 références hôtelières + estimation délais.",
      completed: false,
      clientId: "cli_riad",
      assignedAdminId: "usr_abdelghafour",
      createdAt: daysAgo(1),
    },
    {
      id: "rdv_2",
      title: "Appel de closing — Bistro Le Comptoir",
      date: daysFromNow(2),
      meetingType: "CALL" as const,
      notes: "Clarifier l'option shooting photo incluse dans le pack.",
      completed: false,
      clientId: "cli_bistro",
      assignedAdminId: "usr_nourdine",
      createdAt: daysAgo(2),
    },
    {
      id: "rdv_3",
      title: "Kick-off projet — Clinique Dentaire Anfa",
      date: daysAgo(4),
      meetingType: "IN_PERSON" as const,
      notes: "Récupération des photos et validation de l'arborescence.",
      completed: true,
      clientId: "cli_anfa",
      assignedAdminId: "usr_otman",
      createdAt: daysAgo(7),
    },
  ];

  const tasks = [
    {
      id: "tsk_1",
      title: "Finaliser les maquettes Figma Mobile",
      description: "Adapter la page catalogue immobilier et les filtres pour mobile.",
      category: "SITE_WEB" as const,
      status: "EN_COURS" as const,
      priority: "HAUTE" as const,
      dueDate: daysFromNow(2),
      clientId: "cli_atlas",
      assigneeId: "usr_nourdine",
      createdAt: daysAgo(5),
      updatedAt: daysAgo(1),
    },
    {
      id: "tsk_2",
      title: "Intégration Next.js & bouton WhatsApp",
      description: "Connecter les fiches biens au bouton WhatsApp dynamique.",
      category: "SITE_WEB" as const,
      status: "A_FAIRE" as const,
      priority: "MOYENNE" as const,
      dueDate: daysFromNow(5),
      clientId: "cli_atlas",
      assigneeId: "usr_abdelghafour",
      createdAt: daysAgo(4),
      updatedAt: daysAgo(4),
    },
    {
      id: "tsk_3",
      title: "Optimisation SEO & balises OpenGraph",
      description: "Configurer sitemap, robots.txt et métadonnées locales Casablanca.",
      category: "ADS" as const,
      status: "EN_REVISION" as const,
      priority: "MOYENNE" as const,
      dueDate: daysFromNow(1),
      clientId: "cli_atlas",
      assigneeId: "usr_otman",
      createdAt: daysAgo(6),
      updatedAt: daysAgo(1),
    },
    {
      id: "tsk_4",
      title: "Création dossier Google Drive & charte",
      description: "Importer les logos vectoriels et la palette de couleurs.",
      category: "BRANDING" as const,
      status: "TERMINE" as const,
      priority: "BASSE" as const,
      dueDate: daysAgo(12),
      clientId: "cli_atlas",
      assigneeId: "usr_otman",
      createdAt: daysAgo(15),
      updatedAt: daysAgo(12),
    },
    {
      id: "tsk_5",
      title: "Configurer la prise de RDV en ligne",
      description: "Intégrer les créneaux des 3 dentistes avec confirmation SMS.",
      category: "SITE_WEB" as const,
      status: "A_FAIRE" as const,
      priority: "URGENTE" as const,
      dueDate: daysFromNow(3),
      clientId: "cli_anfa",
      assigneeId: "usr_abdelghafour",
      createdAt: daysAgo(3),
      updatedAt: daysAgo(3),
    },
    {
      id: "tsk_6",
      title: "Design identité visuelle & cartes de visite",
      description: "Proposer 2 directions créatives au Dr. Filali.",
      category: "BRANDING" as const,
      status: "EN_COURS" as const,
      priority: "HAUTE" as const,
      dueDate: daysFromNow(4),
      clientId: "cli_anfa",
      assigneeId: "usr_nourdine",
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1),
    },
    {
      id: "tsk_7",
      title: "Développement Site Web + Moteur de Réservation",
      description: "Pages Suites, Spa, Restaurant et booking direct sans commission OTA.",
      category: "SITE_WEB" as const,
      status: "EN_COURS" as const,
      priority: "URGENTE" as const,
      dueDate: daysFromNow(6),
      clientId: "cli_riad",
      assigneeId: "usr_abdelghafour",
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1),
    },
    {
      id: "tsk_8",
      title: "Création 16 Posts Instagram & Carrousels",
      description: "Calendrier éditorial basé sur le shooting HD des suites & piscine.",
      category: "POSTS" as const,
      status: "A_FAIRE" as const,
      priority: "HAUTE" as const,
      dueDate: daysFromNow(4),
      clientId: "cli_riad",
      assigneeId: "usr_nourdine",
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
    {
      id: "tsk_9",
      title: "Montage Reel Promo 30s (Rushs Drone 4K)",
      description: "Montage dynamique + sous-titres EN/FR pour Meta Ads.",
      category: "VIDEO" as const,
      status: "EN_REVISION" as const,
      priority: "HAUTE" as const,
      dueDate: daysFromNow(2),
      clientId: "cli_riad",
      assigneeId: "usr_otman",
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1),
    },
    {
      id: "tsk_10",
      title: "Lancement Campagne Meta Ads & Google Search UK/FR",
      description: "Ciblage voyageurs luxe Paris / Londres, budget test 5 000 MAD.",
      category: "ADS" as const,
      status: "A_FAIRE" as const,
      priority: "MOYENNE" as const,
      dueDate: daysFromNow(7),
      clientId: "cli_riad",
      assigneeId: "usr_otman",
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
  ];

  const commissions = [
    {
      id: "com_1",
      amount: 2500,
      status: "PAID" as const,
      paidAt: daysAgo(5),
      clientId: "cli_atlas",
      commercialId: "usr_salma",
      createdAt: daysAgo(14),
    },
    {
      id: "com_2",
      amount: 1500,
      status: "PENDING" as const,
      paidAt: null,
      clientId: "cli_anfa",
      commercialId: "usr_mehdi",
      createdAt: daysAgo(6),
    },
  ];

  const notifications = [
    {
      id: "ntf_1",
      title: "Nouveau RDV assigné",
      message: "Mehdi Alaoui a planifié un Google Meet avec Riad Zitoun Luxury.",
      read: false,
      link: "/admin/appointments",
      userId: "usr_abdelghafour",
      createdAt: daysAgo(1),
    },
    {
      id: "ntf_2",
      title: "Tâche urgente assignée",
      message: "Configurer la prise de RDV en ligne (Clinique Dentaire Anfa).",
      read: false,
      link: "/admin/tasks",
      userId: "usr_abdelghafour",
      createdAt: daysAgo(1),
    },
    {
      id: "ntf_3",
      title: "Appel de closing à venir",
      message: "RDV téléphonique avec Bistro Le Comptoir dans 2 jours.",
      read: false,
      link: "/admin/appointments",
      userId: "usr_nourdine",
      createdAt: daysAgo(1),
    },
    {
      id: "ntf_4",
      title: "Commission enregistrée 🎉",
      message: "Clinique Dentaire Anfa est passé en Signé / Payé (+1 500 MAD en attente).",
      read: false,
      link: "/commercial/commissions",
      userId: "usr_mehdi",
      createdAt: daysAgo(2),
    },
    {
      id: "ntf_5",
      title: "Lead à relancer (> 3 jours)",
      message: "Cabinet Juridique Bennani est en statut Intéressé depuis 5 jours sans RDV.",
      read: false,
      link: "/commercial",
      userId: "usr_salma",
      createdAt: daysAgo(1),
    },
  ];

  return {
    users,
    clients,
    assets,
    appointments,
    tasks,
    commissions,
    notifications,
  };
}

export function readDemoDb(): DemoDatabase {
  if (globalForDemo.__prestoDemoDb && IS_VERCEL) {
    return globalForDemo.__prestoDemoDb;
  }
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf-8");
      const parsed = JSON.parse(raw) as DemoDatabase;
      globalForDemo.__prestoDemoDb = parsed;
      return parsed;
    }
  } catch {
    // Fallback to initial seed if file is missing or unreadable
  }
  const initial = createInitialDemoData();
  writeDemoDb(initial);
  return initial;
}

export function writeDemoDb(db: DemoDatabase): void {
  globalForDemo.__prestoDemoDb = db;
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch {
    // On read-only serverless filesystems, keep state in memory
  }
}

export function resetDemoDb(): DemoDatabase {
  const initial = createInitialDemoData();
  writeDemoDb(initial);
  return initial;
}

export function toSafeUser(user: UserRecord): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    commissionType: user.commissionType,
    commissionValue: user.commissionValue,
  };
}

