import { db } from "@/lib/db";
import { onboardingProgress, workspaceMembers } from "@/lib/db/schema";
import { ONBOARDING_STEPS } from "@/lib/onboarding/steps";
import { and, eq } from "drizzle-orm";

export async function maybeCompleteOnboarding(userId: string, workspaceId: string) {
  const steps = await db
    .select()
    .from(onboardingProgress)
    .where(
      and(eq(onboardingProgress.userId, userId), eq(onboardingProgress.workspaceId, workspaceId))
    );

  const allDone =
    steps.length >= ONBOARDING_STEPS.length &&
    ONBOARDING_STEPS.every((s) => steps.find((r) => r.stepName === s && r.completed));

  if (allDone) {
    await db
      .update(workspaceMembers)
      .set({ onboardingCompletedAt: new Date() })
      .where(
        and(eq(workspaceMembers.userId, userId), eq(workspaceMembers.workspaceId, workspaceId))
      );
  }
}
