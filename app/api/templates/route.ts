import { getUserIdFromCookie } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { templates } from "@/lib/db/schema";
import { asc } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  const userId = await getUserIdFromCookie();
  if (!userId) {
    return NextResponse.json({ error: "No session" }, { status: 401 });
  }
  const rows = await db.select().from(templates).orderBy(asc(templates.createdAt));
  return NextResponse.json({ templates: rows });
}
