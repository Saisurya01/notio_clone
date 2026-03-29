import { PageHeader } from "@/components/layout/PageHeader";
import { BlockEditor } from "@/components/blocks/BlockEditor";
import { getUserIdFromCookie } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { pages, workspaceMembers } from "@/lib/db/schema";
import { parseBlocks } from "@/lib/types/blocks";
import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";

export default async function PageView({
  params,
}: {
  params: Promise<{ workspaceId: string; pageId: string }>;
}) {
  const userId = await getUserIdFromCookie();
  if (!userId) notFound();
  const { workspaceId, pageId } = await params;

  const m = await db
    .select()
    .from(workspaceMembers)
    .where(
      and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, userId))
    )
    .limit(1);
  if (m.length === 0) notFound();

  const pageRow = await db.select().from(pages).where(eq(pages.id, pageId)).limit(1);
  const page = pageRow[0];
  if (!page || page.workspaceId !== workspaceId) notFound();

  const allPages = await db
    .select({ id: pages.id, title: pages.title, icon: pages.icon })
    .from(pages)
    .where(eq(pages.workspaceId, workspaceId));

  const pageTitleMap = Object.fromEntries(
    allPages.map((p) => [p.id, { title: p.title, icon: p.icon }])
  );

  return (
    <div>
      <PageHeader
        workspaceId={workspaceId}
        pageId={pageId}
        initialTitle={page.title}
        initialIcon={page.icon}
      />
      <div className="px-8 pb-16 pt-4">
        <BlockEditor
          workspaceId={workspaceId}
          pageId={pageId}
          initialBlocks={parseBlocks(page.blocksJson)}
          pageTitleMap={pageTitleMap}
        />
      </div>
    </div>
  );
}
