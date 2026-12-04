# PROJECT SPECIFICATION & AGENT SKILL: PRESTO ILLICO INTERNAL ERP & CRM

## 1. PROJECT OVERVIEW & GOAL
Build an internal SaaS web application (similar to ClickUp + lightweight CRM) for **Presto Illico** (`prestoillico.com`), a digital web agency run by **3 Co-Founders (Super Admins)**. 
The app manages client projects, tasks, digital assets (synced with Google Drive), sales representatives (Commerciaux), client appointments (RDV), notifications, and automated sales commissions.

## 2. TECH STACK & INFRASTRUCTURE
- **Framework:** Next.js 14/15 (App Router, TypeScript)
- **Styling & UI:** Tailwind CSS + Shadcn/UI + Lucide React Icons
- **Database & Auth:** PostgreSQL (Supabase or Neon) + Prisma ORM + NextAuth.js (Auth.js v5) with Role-Based Access Control (RBAC).
- **File Storage:** Google Drive API (Service Account or OAuth2) to automatically create client folders and upload Logos, PDFs, Contracts, and links.
- **Notifications:** In-app notification bell + Email/Webhook triggers (ready for WhatsApp/Telegram API integration).
- **Deployment:** Vercel.

## 3. BRANDING & CHARTE GRAPHIQUE (PRESTO ILLICO)
- Match the visual identity of `prestoillico.com` (modern, fast, high-trust digital agency aesthetic).
- **Primary Color:** Vibrant Orange/Coral (`#FF5A1F` / `#F97316` - adjustable via CSS variables in `globals.css` to match exact Presto Illico hex).
- **Secondary/Dark Accent:** Deep Slate/Navy (`#0F172A` / `#1E293B`).
- **Backgrounds:** Clean off-white (`#F8FAFC`) for main workspace, pure white (`#FFFFFF`) for cards/modals, with full Dark Mode support.
- **Typography:** `Plus Jakarta Sans` or `Inter` (clean geometric sans-serif).
- **UX Vibe:** Ultra-fast, keyboard-friendly, linear/ClickUp-style clean tables, Kanban boards, and slide-over drawers.

## 4. USER ROLES & PERMISSIONS (RBAC)
Strictly enforce two roles via middleware and server actions:
1. **`SUPER_ADMIN` (3 Co-Founders):**
   - Full read/write/delete access to everything.
   - Manage all projects, tasks, client folders, and Google Drive links.
   - Configure custom commission rates/rules per Commercial.
   - View global financial KPIs (Total Revenue, Pending Commissions, Paid Commissions).
   - Assign which Co-Founder handles which booked RDV.
2. **`COMMERCIAL` (Sales Reps):**
   - Isolated dashboard: Can ONLY see clients/leads they personally added (`createdById == user.id`).
   - Can add new prospects/clients, schedule RDVs, and select which Super Admin will take the call/meeting.
   - Can view their personal Commission Wallet (Pending vs. Approved/Paid commissions).
   - CANNOT view internal agency project tasks, other commercials' leads, or agency financials.

## 5. CORE MODULES & FEATURES

### Module A: Agency Workspace & Projects (Super Admins Only)
- **Client / Project Directory:** Grid and Table view of active clients (Company Name, Phone with 1-click WhatsApp link, Email, City, Pack/Price, Assigned Commercial, Status).
- **Client Data Room (Google Drive Sync):**
  - When a project is created, auto-create a folder in Google Drive (`PrestoIllico_Clients/[Client_Name]`).
  - Inside the app's Project Drawer/Page, allow uploading files (Logos, PDFs, Cahier des charges, Devis) directly to that Drive folder, plus saving external links (Figma, Staging URL, Live URL, Drive Folder URL).
- **ClickUp-Style Task Management:**
  - Kanban Board & List View per project and global view (`À faire`, `En cours`, `En révision`, `Terminé`).
  - Assign tasks to one of the 3 Co-Founders, set priority (`Basse`, `Moyenne`, `Haute`, `Urgente`), due dates, and comments.

### Module B: Commercial CRM & Appointments (RDV)
- **Lead Submission Form:** Commercials log new prospects (Company Name, Contact Person, Phone, Service Needed, Estimated Budget, Notes).
- **Pipeline Statuses:** `Prospect` -> `Intéressé` -> `RDV Fixé` -> `Devis Envoyé` -> `Signé / Payé` -> `Refusé`.
- **RDV Calendar & Assignment:**
  - Date & Time picker for the meeting.
  - Dropdown to assign **which of the 3 Co-Founders** will conduct the meeting/call (`assignedAdminId`).
  - Meeting Type (`Appel Téléphonique`, `Google Meet`, `Visite sur place`).

### Module C: Automated Commission Engine
- Each Commercial has a configurable `commissionType` (`PERCENTAGE` or `FIXED`) and `commissionValue` (set by Super Admins).
- **Trigger:** When a Super Admin changes a client's status to `Signé / Payé` and confirms the deal amount (`dealAmount`), the system automatically calculates the commission and creates a `Commission` record (`status: PENDING`).
- **Payout Tracking:** Super Admins can mark commissions as `PAID` with payment date/reference. Commercials see real-time totals on their dashboard.

### Module D: Smart Notifications & Alerts
- **In-App Notification Center:** Real-time badge & dropdown.
- **Triggers:**
  1. New RDV booked -> Notifies the assigned Co-Founder (and all 3 admins).
  2. Client status changed to `Signé / Payé` -> Notifies the Commercial who brought the lead + logs commission.
  3. Task assigned -> Notifies the assigned Co-Founder.
  4. **Stale Lead Alert:** Highlight leads stuck in `Intéressé` for > 3 days without an RDV.

## 6. PRISMA DATABASE SCHEMA (`schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  SUPER_ADMIN
  COMMERCIAL
}

enum ClientStatus {
  PROSPECT
  INTERESSE
  RDV_FIXE
  DEVIS_ENVOYE
  SIGNE_PAYE
  REFUSE
}

enum TaskStatus {
  A_FAIRE
  EN_COURS
  EN_REVISION
  TERMINE
}

enum Priority {
  BASSE
  MOYENNE
  HAUTE
  URGENTE
}

enum CommissionType {
  PERCENTAGE
  FIXED
}

enum CommissionStatus {
  PENDING
  PAID
}

model User {
  id              String          @id @default(cuid())
  name            String
  email           String          @unique
  password        String
  phone           String?
  role            Role            @default(COMMERCIAL)
  commissionType  CommissionType  @default(PERCENTAGE)
  commissionValue Float           @default(10.0) // e.g., 10% or 500 MAD
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt

  leadsCreated    Client[]        @relation("CommercialLeads")
  rdvsAssigned    Appointment[]   @relation("AdminAppointments")
  tasksAssigned   Task[]          @relation("AdminTasks")
  commissions     Commission[]
  notifications   Notification[]
}

model Client {
  id              String          @id @default(cuid())
  companyName     String
  contactName     String?
  phone           String
  email           String?
  city            String?
  serviceNeeded   String?
  dealAmount      Float           @default(0)
  status          ClientStatus    @default(PROSPECT)
  driveFolderId   String?
  driveFolderUrl  String?
  figmaUrl        String?
  websiteUrl      String?
  notes           String?
  
  commercialId    String
  commercial      User            @relation("CommercialLeads", fields: [commercialId], references: [id])
  
  appointments    Appointment[]
  tasks           Task[]
  assets          ClientAsset[]
  commission      Commission?
  
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt
}

model ClientAsset {
  id          String   @id @default(cuid())
  name        String
  fileType    String   // LOGO, PDF, DEVIS, CONTRACT, OTHER
  driveFileId String?
  fileUrl     String
  clientId    String
  client      Client   @relation(fields: [clientId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
}

model Appointment {
  id              String   @id @default(cuid())
  title           String
  date            DateTime
  meetingType     String   // CALL, MEET, IN_PERSON
  notes           String?
  completed       Boolean  @default(false)
  
  clientId        String
  client          Client   @relation(fields: [clientId], references: [id], onDelete: Cascade)
  
  assignedAdminId String
  assignedAdmin   User     @relation("AdminAppointments", fields: [assignedAdminId], references: [id])
  
  createdAt       DateTime @default(now())
}

model Task {
  id          String     @id @default(cuid())
  title       String
  description String?
  status      TaskStatus @default(A_FAIRE)
  priority    Priority   @default(MOYENNE)
  dueDate     DateTime?
  
  clientId    String
  client      Client     @relation(fields: [clientId], references: [id], onDelete: Cascade)
  
  assigneeId  String?
  assignee    User?      @relation("AdminTasks", fields: [assigneeId], references: [id])
  
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}

model Commission {
  id           String           @id @default(cuid())
  amount       Float
  status       CommissionStatus @default(PENDING)
  paidAt       DateTime?
  
  clientId     String           @unique
  client       Client           @relation(fields: [clientId], references: [id], onDelete: Cascade)
  
  commercialId String
  commercial   User             @relation(fields: [commercialId], references: [id])
  
  createdAt    DateTime         @default(now())
}

model Notification {
  id        String   @id @default(cuid())
  title     String
  message   String
  read      Boolean  @default(false)
  link      String?
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())
}