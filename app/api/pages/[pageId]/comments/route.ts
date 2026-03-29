import { getUserIdFromCookie } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { comments, pages, users, workspaceMembers } from "@/lib/db/schema";
import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

type Params = { params: Promise<{ pageId: string }> };

async function canAccess(pageId: string, userId: string) {
  const p = await db.select().from(pages).where(eq(pages.id, pageId)).limit(1);
  const page = p[0];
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
  const page = await canAccess(pageId, userId);
  if (!page) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const rows = await db
    .select({
      id: comments.id,
      body: comments.body,
      mentionsJson: comments.mentionsJson,
      createdAt: comments.createdAt,
      authorName: users.name,
      authorId: users.id,
    })
    .from(comments)
    .innerJoin(users, eq(comments.userId, users.id))
    .where(eq(comments.pageId, pageId))
    .orderBy(asc(comments.createdAt));

  return NextResponse.json({ comments: rows });
}
