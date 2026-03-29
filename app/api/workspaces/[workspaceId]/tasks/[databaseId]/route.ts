import { getUserIdFromCookie } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { onboardingProgress, taskDatabases, tasks, workspaceMembers } from "@/lib/db/schema";
import { maybeCompleteOnboarding } from "@/lib/onboarding/complete";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { v4 as uuid } from "uuid";

type Params = { params: Promise<{ workspaceId: string; databaseId: string }> };

async function assert(workspaceId: string, databaseId: string, userId: string) {
  const m = await db
    .select()
    .from(workspaceMembers)
    .where(
      and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, userId))
    )
    .limit(1);
  if (m.length === 0) return false;
  const dbRow = await db
    .select()
    .from(taskDatabases)
    .where(and(eq(taskDatabases.id, databaseId), eq(taskDatabases.workspaceId, workspaceId)))
    .limit(1);
  return dbRow.length > 0;
}

export async function POST(req: Request, { params }: Params) {
  const userId = await getUserIdFromCookie();
  if (!userId) return NextResponse.json({ error: "No session" }, { status: 401 });
  const { workspaceId, databaseId } = await params;
  if (!(await assert(workspaceId, databaseId, userId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json()) as {
    name?: string;
    status?: string;
    priority?: string;
    dueDate?: string | null;
  };
  const id = uuid();
  await db.insert(tasks).values({
    id,
    databaseId,
    name: body.name?.trim() || "New task",
    status: body.status ?? "todo",
    priority: body.priority ?? "medium",
    dueDate: body.dueDate ?? null,
    assigneeId: null,
    orderIndex: 999,
    createdAt: new Date(),
  });

  await db
    .update(onboardingProgress)
    .set({ completed: true, completedAt: new Date() })
    .where(
      and(
        eq(onboardingProgress.userId, userId),
        eq(onboardingProgress.workspaceId, workspaceId),
        eq(onboardingProgress.stepName, "add_task")
      )
    );

  await maybeCompleteOnboarding(userId, workspaceId);

  return NextResponse.json({ id });
}
