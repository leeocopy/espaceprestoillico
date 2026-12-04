import {
  PrismaClient,
  Role,
  ClientStatus,
  TaskStatus,
  Priority,
  CommissionType,
  CommissionStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🚀 Seeding Presto Illico ERP & CRM database...");

  const adminPassword = await bcrypt.hash("PrestoAdmin2025!", 10);
  const commercialPassword = await bcrypt.hash("PrestoSales2025!", 10);

  // 1. Seed the 3 Co-Founders (SUPER_ADMIN)
  const abdelghafour = await prisma.user.upsert({
    where: { email: "abdelghafour@prestoillico.com" },
    update: {},
    create: {
      name: "Abdelghafour",
      email: "abdelghafour@prestoillico.com",
      password: adminPassword,
      phone: "+212661000001",
      role: Role.SUPER_ADMIN,
      commissionType: CommissionType.PERCENTAGE,
      commissionValue: 0,
    },
  });

  const nourdine = await prisma.user.upsert({
    where: { email: "nourdine@prestoillico.com" },
    update: {},
    create: {
      name: "Nourdine",
      email: "nourdine@prestoillico.com",
      password: adminPassword,
      phone: "+212661000002",
      role: Role.SUPER_ADMIN,
      commissionType: CommissionType.PERCENTAGE,
      commissionValue: 0,
    },
  });

  const otman = await prisma.user.upsert({
    where: { email: "otman@prestoillico.com" },
    update: {},
    create: {
      name: "Otman",
      email: "otman@prestoillico.com",
      password: adminPassword,
      phone: "+212661000003",
      role: Role.SUPER_ADMIN,
      commissionType: CommissionType.PERCENTAGE,
      commissionValue: 0,
    },
  });

  // 2. Seed Sales Representatives (COMMERCIAL)
  const salma = await prisma.user.upsert({
    where: { email: "salma@prestoillico.com" },
    update: {},
    create: {
      name: "Salma Berrada",
      email: "salma@prestoillico.com",
      password: commercialPassword,
      phone: "+212662100001",
      role: Role.COMMERCIAL,
      commissionType: CommissionType.PERCENTAGE,
      commissionValue: 10.0, // 10%
    },
  });

  const mehdi = await prisma.user.upsert({
    where: { email: "mehdi@prestoillico.com" },
    update: {},
    create: {
      name: "Mehdi Alaoui",
      email: "mehdi@prestoillico.com",
      password: commercialPassword,
      phone: "+212662100002",
      role: Role.COMMERCIAL,
      commissionType: CommissionType.FIXED,
      commissionValue: 1500.0, // 1,500 MAD per signed deal
    },
  });

  // Only seed sample clients/tasks/appointments/commissions if database has no clients yet
  const existingClients = await prisma.client.count();
  if (existingClients > 0) {
    console.log(
      `ℹ️  Database already contains ${existingClients} clients — skipping sample CRM data.`
    );
    return;
  }

  const now = new Date();
  const daysFromNow = (days: number) =>
    new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  const daysAgo = (days: number) =>
    new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  // 3. Seed Clients across Pipeline Statuses
  const maisonAtlas = await prisma.client.create({
    data: {
      companyName: "Maison Atlas Immo",
      contactName: "Nadia Chraibi",
      phone: "+212661234567",
      email: "nadia@maisonatlas.ma",
      city: "Casablanca",
      serviceNeeded: "Site Web Vitrine Premium + SEO Local",
      dealAmount: 25000,
      status: ClientStatus.SIGNE_PAYE,
      driveFolderId: "mock-drive-folder-atlas",
      driveFolderUrl: "https://drive.google.com/drive/folders/mock-drive-folder-atlas",
      figmaUrl: "https://www.figma.com/design/maison-atlas-immo",
      websiteUrl: "https://staging.maisonatlas.prestoillico.com",
      notes: "Client très réactif. Livraison prévue fin du mois.",
      commercialId: salma.id,
      createdAt: daysAgo(18),
    },
  });

  const cliniqueAnfa = await prisma.client.create({
    data: {
      companyName: "Clinique Dentaire Anfa",
      contactName: "Dr. Omar Filali",
      phone: "+212661987654",
      email: "contact@clinique-anfa.ma",
      city: "Casablanca",
      serviceNeeded: "Site Web + Prise de RDV en ligne + Branding",
      dealAmount: 18000,
      status: ClientStatus.SIGNE_PAYE,
      driveFolderId: "mock-drive-folder-anfa",
      driveFolderUrl: "https://drive.google.com/drive/folders/mock-drive-folder-anfa",
      figmaUrl: "https://www.figma.com/design/clinique-anfa",
      notes: "Pack complet validé avec acompte de 50% reçu.",
      commercialId: mehdi.id,
      createdAt: daysAgo(10),
    },
  });

  const bistroComptoir = await prisma.client.create({
    data: {
      companyName: "Bistro Le Comptoir",
      contactName: "Hicham Mansouri",
      phone: "+212663456789",
      email: "hicham@lecomptoir.ma",
      city: "Rabat",
      serviceNeeded: "Site Restaurant + Menu QR + Campagne Meta Ads",
      dealAmount: 12000,
      status: ClientStatus.DEVIS_ENVOYE,
      notes: "Devis envoyé le 01/12, relance prévue cette semaine.",
      commercialId: salma.id,
      createdAt: daysAgo(7),
    },
  });

  const riadZitoun = await prisma.client.create({
    data: {
      companyName: "Riad Zitoun Luxury",
      contactName: "Claire Moreau",
      phone: "+212664567890",
      email: "claire@riadzitoun.com",
      city: "Marrakech",
      serviceNeeded: "Site E-Réservation Directe Multilingue",
      dealAmount: 30000,
      status: ClientStatus.RDV_FIXE,
      notes: "Souhaite réduire sa dépendance à Booking.com.",
      commercialId: mehdi.id,
      createdAt: daysAgo(3),
    },
  });

  // Stale lead (> 3 days in INTERESSE without RDV) to demonstrate Stale Lead Alert
  const cabinetBennani = await prisma.client.create({
    data: {
      companyName: "Cabinet Juridique Bennani",
      contactName: "Me. Rachid Bennani",
      phone: "+212665678901",
      email: "r.bennani@cabinet-bennani.ma",
      city: "Tanger",
      serviceNeeded: "Refonte Site Institutionnel + LinkedIn Ads",
      dealAmount: 15000,
      status: ClientStatus.INTERESSE,
      notes: "Très intéressé lors du premier appel, à relancer pour fixer un RDV.",
      commercialId: salma.id,
      createdAt: daysAgo(5),
    },
  });

  await prisma.client.create({
    data: {
      companyName: "Optique Vision Plus",
      contactName: "Sanaa Kabbaj",
      phone: "+212666789012",
      email: "sanaa@visionplus.ma",
      city: "Fès",
      serviceNeeded: "Boutique E-commerce Lunetterie",
      dealAmount: 8500,
      status: ClientStatus.PROSPECT,
      notes: "Lead entrant via Instagram.",
      commercialId: mehdi.id,
      createdAt: daysAgo(1),
    },
  });

  // 4. Seed Client Assets (Data Room)
  await prisma.clientAsset.createMany({
    data: [
      {
        name: "Logo_Maison_Atlas_HD.svg",
        fileType: "LOGO",
        driveFileId: "mock-file-1",
        fileUrl: "https://drive.google.com/file/d/mock-file-1/view",
        clientId: maisonAtlas.id,
      },
      {
        name: "Devis_Signe_MaisonAtlas.pdf",
        fileType: "DEVIS",
        driveFileId: "mock-file-2",
        fileUrl: "https://drive.google.com/file/d/mock-file-2/view",
        clientId: maisonAtlas.id,
      },
      {
        name: "Cahier_des_Charges_Anfa.pdf",
        fileType: "PDF",
        driveFileId: "mock-file-3",
        fileUrl: "https://drive.google.com/file/d/mock-file-3/view",
        clientId: cliniqueAnfa.id,
      },
    ],
  });

  // 5. Seed Appointments (RDV)
  await prisma.appointment.createMany({
    data: [
      {
        title: "Démo maquette & validation devis — Riad Zitoun",
        date: daysFromNow(1),
        meetingType: "MEET",
        notes: "Présenter 2 références hôtelières + estimation délais.",
        completed: false,
        clientId: riadZitoun.id,
        assignedAdminId: abdelghafour.id,
      },
      {
        title: "Appel de closing — Bistro Le Comptoir",
        date: daysFromNow(2),
        meetingType: "CALL",
        notes: "Clarifier l'option shooting photo incluse dans le pack.",
        completed: false,
        clientId: bistroComptoir.id,
        assignedAdminId: nourdine.id,
      },
      {
        title: "Kick-off projet — Clinique Dentaire Anfa",
        date: daysAgo(4),
        meetingType: "IN_PERSON",
        notes: "Récupération des photos de la clinique et validation arborescence.",
        completed: true,
        clientId: cliniqueAnfa.id,
        assignedAdminId: otman.id,
      },
    ],
  });

  // 6. Seed ClickUp-style Tasks
  await prisma.task.createMany({
    data: [
      {
        title: "Finaliser les maquettes Figma Mobile",
        description: "Adapter la page catalogue immobilier et les filtres pour mobile.",
        status: TaskStatus.EN_COURS,
        priority: Priority.HAUTE,
        dueDate: daysFromNow(2),
        clientId: maisonAtlas.id,
        assigneeId: nourdine.id,
      },
      {
        title: "Intégration Next.js & formulaire WhatsApp",
        description: "Connecter les fiches biens au bouton WhatsApp dynamique.",
        status: TaskStatus.A_FAIRE,
        priority: Priority.MOYENNE,
        dueDate: daysFromNow(5),
        clientId: maisonAtlas.id,
        assigneeId: abdelghafour.id,
      },
      {
        title: "Optimisation SEO & balises OpenGraph",
        description: "Configurer sitemap, robots.txt et métadonnées locales Casablanca.",
        status: TaskStatus.EN_REVISION,
        priority: Priority.MOYENNE,
        dueDate: daysFromNow(1),
        clientId: maisonAtlas.id,
        assigneeId: otman.id,
      },
      {
        title: "Création dossier Google Drive & charte",
        description: "Importer les logos vectoriels et la palette de couleurs.",
        status: TaskStatus.TERMINE,
        priority: Priority.BASSE,
        dueDate: daysAgo(12),
        clientId: maisonAtlas.id,
        assigneeId: otman.id,
      },
      {
        title: "Configurer le module de prise de RDV en ligne",
        description: "Intégrer les créneaux des 3 dentistes avec confirmation SMS.",
        status: TaskStatus.A_FAIRE,
        priority: Priority.URGENTE,
        dueDate: daysFromNow(3),
        clientId: cliniqueAnfa.id,
        assigneeId: abdelghafour.id,
      },
      {
        title: "Design identité visuelle & cartes de visite",
        description: "Proposer 2 directions créatives au Dr. Filali.",
        status: TaskStatus.EN_COURS,
        priority: Priority.HAUTE,
        dueDate: daysFromNow(4),
        clientId: cliniqueAnfa.id,
        assigneeId: nourdine.id,
      },
    ],
  });

  // 7. Seed Automated Commissions
  await prisma.commission.createMany({
    data: [
      {
        amount: 2500, // 10% of 25,000 MAD
        status: CommissionStatus.PAID,
        paidAt: daysAgo(5),
        clientId: maisonAtlas.id,
        commercialId: salma.id,
      },
      {
        amount: 1500, // Fixed 1,500 MAD
        status: CommissionStatus.PENDING,
        clientId: cliniqueAnfa.id,
        commercialId: mehdi.id,
      },
    ],
  });

  // 8. Seed Notifications
  await prisma.notification.createMany({
    data: [
      {
        title: "Nouveau RDV assigné",
        message: "Mehdi Alaoui a planifié un RDV Google Meet avec Riad Zitoun Luxury.",
        read: false,
        link: "/appointments",
        userId: abdelghafour.id,
      },
      {
        title: "Nouvelle tâche urgente",
        message: "Configurer le module de prise de RDV en ligne (Clinique Dentaire Anfa).",
        read: false,
        link: "/tasks",
        userId: abdelghafour.id,
      },
      {
        title: "Appel de closing à venir",
        message: "RDV téléphonique avec Bistro Le Comptoir dans 2 jours.",
        read: false,
        link: "/appointments",
        userId: nourdine.id,
      },
      {
        title: "Commission enregistrée 🎉",
        message: "Clinique Dentaire Anfa est passé en Signé / Payé (+1 500 MAD en attente).",
        read: false,
        link: "/commissions",
        userId: mehdi.id,
      },
      {
        title: "Lead à relancer (> 3 jours)",
        message: `${cabinetBennani.companyName} est en statut Intéressé depuis 5 jours sans RDV.`,
        read: false,
        link: "/crm",
        userId: salma.id,
      },
    ],
  });

  console.log("✅ Presto Illico seed completed successfully!");
  console.log("   Co-Founders (SUPER_ADMIN): abdelghafour@prestoillico.com, nourdine@prestoillico.com, otman@prestoillico.com / PrestoAdmin2025!");
  console.log("   Commerciaux (COMMERCIAL):  salma@prestoillico.com, mehdi@prestoillico.com / PrestoSales2025!");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

