import { getUserIdFromCookie } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { onboardingProgress, pages, workspaceMembers } from "@/lib/db/schema";
import { maybeCompleteOnboarding } from "@/lib/onboarding/complete";
import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { v4 as uuid } from "uuid";

type Params = { params: Promise<{ workspaceId: string }> };

async function assertMember(workspaceId: string, userId: string) {
  const m = await db
    .select()
    .from(workspaceMembers)
    .where(
      and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, userId))
    )
    .limit(1);
  return m.length > 0;
}

export async function GET(_req: Request, { params }: Params) {
  const userId = await getUserIdFromCookie();
  if (!userId) return NextResponse.json({ error: "No session" }, { status: 401 });
  const { workspaceId } = await params;
  if (!(await assertMember(workspaceId, userId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rows = await db
    .select({
      id: pages.id,
      title: pages.title,
      icon: pages.icon,
      parentId: pages.parentId,
      sidebarPosition: pages.sidebarPosition,
      isPinnedSidebar: pages.isPinnedSidebar,
    })
    .from(pages)
    .where(eq(pages.workspaceId, workspaceId))
    .orderBy(asc(pages.sidebarPosition), asc(pages.title));

  return NextResponse.json({ pages: rows });
}

export async function POST(req: Request, { params }: Params) {
  const userId = await getUserIdFromCookie();
  if (!userId) return NextResponse.json({ error: "No session" }, { status: 401 });
  const { workspaceId } = await params;
  if (!(await assertMember(workspaceId, userId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json()) as { title?: string; parentId?: string | null };
  const title = body.title?.trim() || "Untitled";
  const parentId = body.parentId ?? null;

  const id = uuid();
  const now = new Date();

  await db.insert(pages).values({
    id,
    workspaceId,
    title,
    icon: "📄",
    parentId,
    blocksJson: "[]",
    sidebarPosition: null,
    isPinnedSidebar: false,
    createdAt: now,
    updatedAt: now,
  });

  await db
    .update(onboardingProgress)
    .set({
      completed: true,
      completedAt: new Date(),
    })
    .where(
      and(
        eq(onboardingProgress.userId, userId),
        eq(onboardingProgress.workspaceId, workspaceId),
        eq(onboardingProgress.stepName, "create_first_page")
      )
    );

  await maybeCompleteOnboarding(userId, workspaceId);

  return NextResponse.json({ id });
}
