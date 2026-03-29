import { getUserIdFromCookie } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { taskDatabases, tasks, workspaceMembers } from "@/lib/db/schema";
import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

type Params = { params: Promise<{ workspaceId: string; databaseId: string }> };

export async function GET(_req: Request, { params }: Params) {
  const userId = await getUserIdFromCookie();
  if (!userId) return NextResponse.json({ error: "No session" }, { status: 401 });
  const { workspaceId, databaseId } = await params;

  const m = await db
    .select()
    .from(workspaceMembers)
    .where(
      and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, userId))
    )
    .limit(1);
  if (m.length === 0) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const dbRow = await db
    .select()
    .from(taskDatabases)
    .where(and(eq(taskDatabases.id, databaseId), eq(taskDatabases.workspaceId, workspaceId)))
    .limit(1);
  if (dbRow.length === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const rows = await db
    .select()
    .from(tasks)
    .where(eq(tasks.databaseId, databaseId))
    .orderBy(asc(tasks.orderIndex));

  return NextResponse.json({ tasks: rows });
}
