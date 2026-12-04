import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { readDemoDb, toSafeUser } from "@/lib/demo-store";
import { ClientWorkspace } from "./client-workspace";

export default async function AdminClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser("SUPER_ADMIN");
  const { id } = await params;

  const db = readDemoDb();
  const client = db.clients.find((c) => c.id === id);
  if (!client) {
    notFound();
  }

  const tasks = db.tasks.filter((t) => t.clientId === client.id);
  const assets = db.assets.filter((a) => a.clientId === client.id);
  const appointments = db.appointments
    .filter((a) => a.clientId === client.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const admins = db.users
    .filter((u) => u.role === "SUPER_ADMIN")
    .map(toSafeUser);
  const commercial = db.users.find((u) => u.id === client.commercialId);

  return (
    <ClientWorkspace
      client={client}
      tasks={tasks}
      assets={assets}
      appointments={appointments}
      admins={admins}
      commercialName={commercial?.name || "—"}
    />
  );
}

