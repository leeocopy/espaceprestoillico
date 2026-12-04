import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { readDemoDb, toSafeUser } from "@/lib/demo-store";
import { LoginClient } from "./login-client";

export default async function LoginPage() {
  const currentUser = await getCurrentUser();
  if (currentUser) {
    redirect(currentUser.role === "SUPER_ADMIN" ? "/admin" : "/commercial");
  }

  const db = readDemoDb();
  const users = db.users.map(toSafeUser);
  return <LoginClient users={users} />;
}
