import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readDemoDb, toSafeUser } from "./demo-store";
import type { Role, SafeUser } from "./types";

export const SESSION_COOKIE = "presto_session";

interface SessionPayload {
  userId: string;
  role: Role;
}

export function encodeSession(payload: SessionPayload): string {
  return Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
}

export function decodeSession(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(token, "base64url").toString("utf-8")
    ) as SessionPayload;
    if (
      parsed &&
      typeof parsed.userId === "string" &&
      (parsed.role === "SUPER_ADMIN" || parsed.role === "COMMERCIAL")
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const payload = decodeSession(token);
  if (!payload) return null;

  const db = readDemoDb();
  const user = db.users.find((u) => u.id === payload.userId);
  if (!user) return null;
  return toSafeUser(user);
}

export async function requireUser(allowedRole?: Role): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?expired=1");
  }
  if (allowedRole && user.role !== allowedRole) {
    redirect(user.role === "SUPER_ADMIN" ? "/admin" : "/commercial");
  }
  return user;
}

