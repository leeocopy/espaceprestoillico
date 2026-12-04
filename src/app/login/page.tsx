import { readDemoDb, toSafeUser } from "@/lib/demo-store";
import { LoginClient } from "./login-client";

export default function LoginPage() {
  const db = readDemoDb();
  const users = db.users.map(toSafeUser);
  return <LoginClient users={users} />;
}

