import { requireUser } from "@/lib/auth";
import { readDemoDb, toSafeUser } from "@/lib/demo-store";
import { CommercialDashboardClient } from "./commercial-client";

export default async function CommercialPage() {
  const user = await requireUser("COMMERCIAL");
  const db = readDemoDb();

  // Strict RBAC isolation: ONLY leads created by this commercial
  const myClients = db.clients.filter((c) => c.commercialId === user.id);
  const myClientIds = new Set(myClients.map((c) => c.id));
  const myAppointments = db.appointments.filter((a) =>
    myClientIds.has(a.clientId)
  );
  const myCommissions = db.commissions.filter(
    (c) => c.commercialId === user.id
  );
  const admins = db.users
    .filter((u) => u.role === "SUPER_ADMIN")
    .map(toSafeUser);

  return (
    <CommercialDashboardClient
      user={user}
      clients={myClients}
      appointments={myAppointments}
      commissions={myCommissions}
      admins={admins}
    />
  );
}

