import { readDemoDb, toSafeUser } from "@/lib/demo-store";
import { AdminAppointmentsClient } from "./appointments-client";

export default function AdminAppointmentsPage() {
  const db = readDemoDb();
  return (
    <AdminAppointmentsClient
      appointments={db.appointments}
      clients={db.clients}
      admins={db.users.filter((u) => u.role === "SUPER_ADMIN").map(toSafeUser)}
    />
  );
}

