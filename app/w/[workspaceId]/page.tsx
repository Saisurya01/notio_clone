import { db } from "@/lib/db";
import { pages } from "@/lib/db/schema";
import { and, asc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export default async function WorkspaceHome({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  const pinned = await db
    .select({ id: pages.id })
    .from(pages)
    .where(and(eq(pages.workspaceId, workspaceId), eq(pages.isPinnedSidebar, true)))
    .orderBy(asc(pages.sidebarPosition))
    .limit(1);

  if (pinned[0]) {
    redirect(`/w/${workspaceId}/p/${pinned[0].id}`);
  }

  const anyPage = await db
    .select({ id: pages.id })
    .from(pages)
    .where(eq(pages.workspaceId, workspaceId))
    .limit(1);

  if (anyPage[0]) {
    redirect(`/w/${workspaceId}/p/${anyPage[0].id}`);
  }

  redirect("/");
}
