import { requireUser } from "@/lib/auth";
import { readDemoDb, toSafeUser } from "@/lib/demo-store";
import { AppShell } from "@/components/app-shell";

export default async function CommercialLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser("COMMERCIAL");
  const db = readDemoDb();
  const allUsers = db.users.map(toSafeUser);
  const notifications = db.notifications
    .filter((n) => n.userId === user.id)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  return (
    <AppShell user={user} allUsers={allUsers} notifications={notifications}>
      {children}
    </AppShell>
  );
}

