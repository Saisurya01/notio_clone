import { getUserIdFromCookie } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { onboardingProgress, workspaceMembers } from "@/lib/db/schema";
import { ONBOARDING_STEPS } from "@/lib/onboarding/steps";
import { maybeCompleteOnboarding } from "@/lib/onboarding/complete";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

type Params = { params: Promise<{ workspaceId: string }> };

async function member(workspaceId: string, userId: string) {
  const m = await db
    .select()
    .from(workspaceMembers)
    .where(
      and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, userId))
    )
    .limit(1);
  return m[0];
}

export async function GET(_req: Request, { params }: Params) {
  const userId = await getUserIdFromCookie();
  if (!userId) return NextResponse.json({ error: "No session" }, { status: 401 });
  const { workspaceId } = await params;
  if (!(await member(workspaceId, userId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rows = await db
    .select()
    .from(onboardingProgress)
    .where(
      and(eq(onboardingProgress.userId, userId), eq(onboardingProgress.workspaceId, workspaceId))
    );

  const wm = await member(workspaceId, userId);

  return NextResponse.json({
    steps: ONBOARDING_STEPS.map((name) => {
      const r = rows.find((x) => x.stepName === name);
      return { name, completed: r?.completed ?? false, completedAt: r?.completedAt ?? null };
    }),
    onboardingCompletedAt: wm?.onboardingCompletedAt ?? null,
  });
}

export async function PATCH(req: Request, { params }: Params) {
  const userId = await getUserIdFromCookie();
  if (!userId) return NextResponse.json({ error: "No session" }, { status: 401 });
  const { workspaceId } = await params;
  if (!(await member(workspaceId, userId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json()) as { stepName?: string; completed?: boolean };
  if (!body.stepName) return NextResponse.json({ error: "stepName required" }, { status: 400 });

  await db
    .update(onboardingProgress)
    .set({
      completed: body.completed ?? true,
      completedAt: body.completed ? new Date() : null,
    })
    .where(
      and(
        eq(onboardingProgress.userId, userId),
        eq(onboardingProgress.workspaceId, workspaceId),
        eq(onboardingProgress.stepName, body.stepName)
      )
    );

  await maybeCompleteOnboarding(userId, workspaceId);

  return NextResponse.json({ ok: true });
}
