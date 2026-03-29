import { getUserIdFromCookie } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { pages, workspaceMembers } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

type Params = { params: Promise<{ pageId: string }> };

async function loadAuthorizedPage(pageId: string, userId: string) {
  const row = await db.select().from(pages).where(eq(pages.id, pageId)).limit(1);
  const page = row[0];
  if (!page) return null;
  const m = await db
    .select()
    .from(workspaceMembers)
    .where(
      and(eq(workspaceMembers.workspaceId, page.workspaceId), eq(workspaceMembers.userId, userId))
    )
    .limit(1);
  if (m.length === 0) return null;
  return page;
}

export async function GET(_req: Request, { params }: Params) {
  const userId = await getUserIdFromCookie();
  if (!userId) return NextResponse.json({ error: "No session" }, { status: 401 });
  const { pageId } = await params;
  const page = await loadAuthorizedPage(pageId, userId);
  if (!page) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({
    id: page.id,
    workspaceId: page.workspaceId,
    title: page.title,
    icon: page.icon,
    parentId: page.parentId,
    blocksJson: page.blocksJson,
    updatedAt: page.updatedAt,
  });
}

export async function PATCH(req: Request, { params }: Params) {
  const userId = await getUserIdFromCookie();
  if (!userId) return NextResponse.json({ error: "No session" }, { status: 401 });
  const { pageId } = await params;
  const page = await loadAuthorizedPage(pageId, userId);
  if (!page) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = (await req.json()) as {
    title?: string;
    icon?: string | null;
    blocksJson?: string;
  };

  await db
    .update(pages)
    .set({
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(body.icon !== undefined ? { icon: body.icon } : {}),
      ...(body.blocksJson !== undefined ? { blocksJson: body.blocksJson } : {}),
      updatedAt: new Date(),
    })
    .where(eq(pages.id, pageId));

  return NextResponse.json({ ok: true });
}
