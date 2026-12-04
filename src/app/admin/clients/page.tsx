import { readDemoDb, toSafeUser } from "@/lib/demo-store";
import { AdminClientsClient } from "./clients-client";

export default function AdminClientsPage() {
  const db = readDemoDb();
  return (
    <AdminClientsClient
      clients={db.clients}
      assets={db.assets}
      appointments={db.appointments}
      users={db.users.map(toSafeUser)}
    />
  );
}

