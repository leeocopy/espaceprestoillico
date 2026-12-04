import { readDemoDb, toSafeUser } from "@/lib/demo-store";
import { AdminTasksClient } from "./tasks-client";

export default function AdminTasksPage() {
  const db = readDemoDb();
  return (
    <AdminTasksClient
      tasks={db.tasks}
      clients={db.clients}
      admins={db.users.filter((u) => u.role === "SUPER_ADMIN").map(toSafeUser)}
    />
  );
}

