import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { v4 as uuid } from "uuid";

export const SESSION_COOKIE = "notio_uid";

export async function getUserIdFromCookie(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(SESSION_COOKIE)?.value ?? null;
}

export async function findUserName(userId: string): Promise<string | undefined> {
  const row = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return row[0]?.name;
}

/** Use only from Route Handlers (sets cookie). */
export async function bootstrapSession(): Promise<{ userId: string; name: string }> {
  const jar = await cookies();
  let userId = jar.get(SESSION_COOKIE)?.value;
  const now = new Date();

  if (!userId) {
    userId = uuid();
    await db.insert(users).values({
      id: userId,
      name: "Guest",
      email: null,
      createdAt: now,
    });
    jar.set(SESSION_COOKIE, userId, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 400,
    });
  } else {
    const existing = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (existing.length === 0) {
      await db.insert(users).values({
        id: userId,
        name: "Guest",
        email: null,
        createdAt: now,
      });
    }
  }

  const row = await db.select().from(users).where(eq(users.id, userId!)).limit(1);
  return { userId: userId!, name: row[0]?.name ?? "Guest" };
}
