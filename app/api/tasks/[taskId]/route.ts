import { getUserIdFromCookie } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { taskDatabases, tasks, workspaceMembers } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

type Params = { params: Promise<{ taskId: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const userId = await getUserIdFromCookie();
  if (!userId) return NextResponse.json({ error: "No session" }, { status: 401 });
  const { taskId } = await params;

  const row = await db.select().from(tasks).where(eq(tasks.id, taskId)).limit(1);
  const task = row[0];
  if (!task) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const dbMeta = await db
    .select()
    .from(taskDatabases)
    .where(eq(taskDatabases.id, task.databaseId))
    .limit(1);
  const meta = dbMeta[0];
  if (!meta) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const m = await db
    .select()
    .from(workspaceMembers)
    .where(
      and(eq(workspaceMembers.workspaceId, meta.workspaceId), eq(workspaceMembers.userId, userId))
    )
    .limit(1);
  if (m.length === 0) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = (await req.json()) as {
    name?: string;
    status?: string;
    priority?: string;
    dueDate?: string | null;
    assigneeId?: string | null;
    orderIndex?: number;
  };

  await db
    .update(tasks)
    .set({
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.status !== undefined ? { status: body.status } : {}),
      ...(body.priority !== undefined ? { priority: body.priority } : {}),
      ...(body.dueDate !== undefined ? { dueDate: body.dueDate } : {}),
      ...(body.assigneeId !== undefined ? { assigneeId: body.assigneeId } : {}),
      ...(body.orderIndex !== undefined ? { orderIndex: body.orderIndex } : {}),
    })
    .where(eq(tasks.id, taskId));

  return NextResponse.json({ ok: true });
}
