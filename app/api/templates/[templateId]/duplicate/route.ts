import { getUserIdFromCookie } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { pages, templates, workspaceMembers } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { v4 as uuid } from "uuid";

type Params = { params: Promise<{ templateId: string }> };

export async function POST(req: Request, { params }: Params) {
  const userId = await getUserIdFromCookie();
  if (!userId) return NextResponse.json({ error: "No session" }, { status: 401 });
  const { templateId } = await params;
  const body = (await req.json()) as { workspaceId?: string; title?: string };
  if (!body.workspaceId) return NextResponse.json({ error: "workspaceId required" }, { status: 400 });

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

  const t = await db.select().from(templates).where(eq(templates.id, templateId)).limit(1);
  if (t.length === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const payload = JSON.parse(t[0].contentJson) as { blocks?: unknown };
  const blocksJson = JSON.stringify(payload.blocks ?? []);

  const id = uuid();
  const now = new Date();
  await db.insert(pages).values({
    id,
    workspaceId: body.workspaceId,
    title: body.title?.trim() || t[0].name,
    icon: "📋",
    parentId: null,
    blocksJson,
    sidebarPosition: null,
    isPinnedSidebar: false,
    createdAt: now,
    updatedAt: now,
  });

  return NextResponse.json({ pageId: id });
}
