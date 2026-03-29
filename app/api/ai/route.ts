import { getUserIdFromCookie } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { onboardingProgress, workspaceMembers } from "@/lib/db/schema";
import { maybeCompleteOnboarding } from "@/lib/onboarding/complete";
import { and, eq } from "drizzle-orm";
import OpenAI from "openai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const userId = await getUserIdFromCookie();
  if (!userId) return NextResponse.json({ error: "No session" }, { status: 401 });

  const body = (await req.json()) as {
    action: "summarize" | "expand" | "notes_to_tasks";
    text?: string;
    workspaceId?: string;
  };

  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    return NextResponse.json(
      {
        error: "Missing OPENAI_API_KEY",
        hint: "Add your OpenAI API key to .env.local to enable AI actions.",
      },
      { status: 503 }
    );
  }

  if (body.workspaceId) {
    const m = await db
      .select()
      .from(workspaceMembers)
      .where(
        and(
          eq(workspaceMembers.workspaceId, body.workspaceId),
          eq(workspaceMembers.userId, userId)
        )
      )
      .limit(1);
    if (m.length === 0) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const client = new OpenAI({ apiKey: key });
  const text = body.text ?? "";

  let prompt = "";
  if (body.action === "summarize") {
    prompt = `Summarize the following notes in 3-5 bullet points:\n\n${text}`;
  } else if (body.action === "expand") {
    prompt = `Expand the following into a clearer paragraph with sub-bullets where helpful:\n\n${text}`;
  } else {
    prompt = `Convert the following notes into a JSON array of tasks with fields name, status (todo|in_progress|done), priority (low|medium|high). Notes:\n\n${text}\n\nReturn ONLY valid JSON array.`;
  }

  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.4,
  });

  const out = completion.choices[0]?.message?.content ?? "";

  if (body.workspaceId) {
    await db
      .update(onboardingProgress)
      .set({ completed: true, completedAt: new Date() })
      .where(
        and(
          eq(onboardingProgress.userId, userId),
          eq(onboardingProgress.workspaceId, body.workspaceId),
          eq(onboardingProgress.stepName, "use_ai")
        )
      );
    await maybeCompleteOnboarding(userId, body.workspaceId);
  }

  return NextResponse.json({ result: out });
}
