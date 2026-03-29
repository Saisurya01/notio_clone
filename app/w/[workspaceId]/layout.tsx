import { getUserIdFromCookie } from "@/lib/auth/session";
import { Sidebar } from "@/components/layout/Sidebar";
import { db } from "@/lib/db";
import { pages, workspaceMembers } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import Link from "next/link";

export default async function WorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  const userId = await getUserIdFromCookie();

  if (!userId) {
    return (
      <div className="mx-auto max-w-lg px-6 py-16 text-center">
        <p className="mb-4 text-muted">Start a session from the home page to open this workspace.</p>
        <Link className="text-accent underline" href="/">
          Go home
        </Link>
      </div>
    );
  }

  const m = await db
    .select()
    .from(workspaceMembers)
    .where(
      and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, userId))
    )
    .limit(1);

  if (m.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-6 py-16 text-center">
        <p className="mb-4 text-muted">You do not have access to this workspace.</p>
        <Link className="text-accent underline" href="/">
          Go home
        </Link>
      </div>
    );
  }

  const pageRows = await db
    .select({
      id: pages.id,
      title: pages.title,
      icon: pages.icon,
      parentId: pages.parentId,
      sidebarPosition: pages.sidebarPosition,
      isPinnedSidebar: pages.isPinnedSidebar,
    })
    .from(pages)
    .where(eq(pages.workspaceId, workspaceId));

  return (
    <div className="flex min-h-screen">
      <Sidebar workspaceId={workspaceId} initialPages={pageRows} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
