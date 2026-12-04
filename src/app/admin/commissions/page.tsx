import { readDemoDb, toSafeUser } from "@/lib/demo-store";
import { AdminCommissionsClient } from "./commissions-client";

export default function AdminCommissionsPage() {
  const db = readDemoDb();
  return (
    <AdminCommissionsClient
      commissions={db.commissions}
      clients={db.clients}
      commercials={db.users
        .filter((u) => u.role === "COMMERCIAL")
        .map(toSafeUser)}
    />
  );
}

