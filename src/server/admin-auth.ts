import { createHash, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";

import { env } from "@/lib/env";

const ADMIN_COOKIE_NAME = "news_admin_session";

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(ADMIN_COOKIE_NAME)?.value;

  if (!raw) {
    return false;
  }

  return safeEqual(raw, expectedSessionToken());
}

export async function createAdminSession(password: string): Promise<boolean> {
  if (!safeEqual(hashPassword(password), hashPassword(env.ADMIN_PASSWORD))) {
    return false;
  }

  const cookieStore = await cookies();
  cookieStore.set({
    name: ADMIN_COOKIE_NAME,
    value: expectedSessionToken(),
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  return true;
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
}

export async function requireAdminSession(): Promise<void> {
  const hasSession = await isAdminAuthenticated();
  if (!hasSession) {
    throw new Error("Admin session required.");
  }
}

function expectedSessionToken(): string {
  return hashPassword(`session:${env.ADMIN_PASSWORD}`);
}

function hashPassword(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const aBuffer = Buffer.from(a);
  const bBuffer = Buffer.from(b);

  if (aBuffer.length !== bBuffer.length) {
    return false;
  }

  return timingSafeEqual(aBuffer, bBuffer);
}
