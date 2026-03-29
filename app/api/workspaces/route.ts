import { getUserIdFromCookie } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { workspaces, workspaceMembers } from "@/lib/db/schema";
import { createWorkspaceForUser } from "@/lib/workspace/createWorkspace";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const userId = await getUserIdFromCookie();
  if (!userId) {
    return NextResponse.json({ error: "No session" }, { status: 401 });
  }
  const body = (await req.json()) as { name?: string };
  const name = body.name?.trim() || "My workspace";
  const { workspaceId, welcomePageId } = await createWorkspaceForUser(userId, name);
  return NextResponse.json({ workspaceId, welcomePageId });
}

export async function GET() {
  const userId = await getUserIdFromCookie();
  if (!userId) {
    return NextResponse.json({ workspaces: [] });
  }
  const rows = await db
    .select({
      id: workspaces.id,
      name: workspaces.name,
    })
    .from(workspaces)
    .innerJoin(workspaceMembers, eq(workspaceMembers.workspaceId, workspaces.id))
    .where(eq(workspaceMembers.userId, userId));
  return NextResponse.json({ workspaces: rows });
}
