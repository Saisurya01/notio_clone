import { db } from "@/lib/db";
import {
  comments,
  onboardingProgress,
  pages,
  taskDatabases,
  tasks,
  templates,
  users,
  workspaceMembers,
  workspaces,
} from "@/lib/db/schema";
import { buildWelcomeBlocks, templatePayloadFromBlocks } from "@/lib/onboarding/buildWelcomeBlocks";
import { ONBOARDING_STEPS } from "@/lib/onboarding/steps";
import { stringifyBlocks } from "@/lib/types/blocks";
import { eq } from "drizzle-orm";
import { v4 as uuid } from "uuid";

export type CreateWorkspaceResult = {
  workspaceId: string;
  welcomePageId: string;
};

export async function createWorkspaceForUser(
  userId: string,
  workspaceName: string
): Promise<CreateWorkspaceResult> {
  const workspaceId = uuid();
  const welcomePageId = uuid();
  const childA = uuid();
  const childB = uuid();
  const databaseId = uuid();

  const now = new Date();

  await db.insert(workspaces).values({
    id: workspaceId,
    name: workspaceName,
    createdAt: now,
  });

  await db.insert(workspaceMembers).values({
    userId,
    workspaceId,
    role: "owner",
  });

  await db.insert(pages).values([
    {
      id: welcomePageId,
      workspaceId,
      title: "Welcome to Your Workspace",
      icon: "👋",
      parentId: null,
      blocksJson: "[]",
      sidebarPosition: 0,
      isPinnedSidebar: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: childA,
      workspaceId,
      title: "My First Page",
      icon: "📄",
      parentId: welcomePageId,
      blocksJson: stringifyBlocks([
        {
          id: uuid(),
          type: "heading",
          level: 2,
          content: "My First Page",
        },
        {
          id: uuid(),
          type: "paragraph",
          content:
            "You opened a nested page. Create more from the sidebar or by linking pages inside your notes.",
        },
      ]),
      sidebarPosition: null,
      isPinnedSidebar: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: childB,
      workspaceId,
      title: "Project Notes",
      icon: "🗂️",
      parentId: welcomePageId,
      blocksJson: stringifyBlocks([
        {
          id: uuid(),
          type: "heading",
          level: 2,
          content: "Project Notes",
        },
        {
          id: uuid(),
          type: "paragraph",
          content: "Use this area for meeting notes, specs, or links. Everything stays inside your workspace.",
        },
      ]),
      sidebarPosition: null,
      isPinnedSidebar: false,
      createdAt: now,
      updatedAt: now,
    },
  ]);

  await db.insert(taskDatabases).values({
    id: databaseId,
    workspaceId,
    pageId: welcomePageId,
    name: "Sample tasks",
    createdAt: now,
  });

  const taskRows = [
    {
      id: uuid(),
      name: "Draft project overview",
      status: "todo",
      priority: "high",
      dueDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
      orderIndex: 0,
    },
    {
      id: uuid(),
      name: "Review block editor",
      status: "in_progress",
      priority: "medium",
      dueDate: new Date(Date.now() + 86400000 * 5).toISOString().slice(0, 10),
      orderIndex: 1,
    },
    {
      id: uuid(),
      name: "Share workspace with teammate",
      status: "done",
      priority: "low",
      dueDate: null as string | null,
      orderIndex: 2,
    },
  ];

  await db.insert(tasks).values(
    taskRows.map((t, i) => ({
      id: t.id,
      databaseId,
      name: t.name,
      status: t.status,
      priority: t.priority,
      dueDate: t.dueDate,
      assigneeId: i === 0 ? userId : null,
      orderIndex: t.orderIndex,
      createdAt: now,
    }))
  );

  const blocks = buildWelcomeBlocks({
    childPageIds: [childA, childB],
    databaseId,
  });

  await db
    .update(pages)
    .set({
      blocksJson: stringifyBlocks(blocks),
      updatedAt: new Date(),
    })
    .where(eq(pages.id, welcomePageId));

  const templateId = uuid();
  await db.insert(templates).values({
    id: templateId,
    name: "Welcome to Your Workspace",
    contentJson: JSON.stringify(templatePayloadFromBlocks(blocks)),
    createdAt: now,
  });

  const alexId = "user_demo_alex";
  await db.insert(users).values({
    id: alexId,
    name: "Alex",
    email: "alex@example.com",
    createdAt: now,
  }).onConflictDoNothing();

  await db.insert(comments).values([
    {
      id: uuid(),
      pageId: welcomePageId,
      userId: alexId,
      body: "Welcome! Try mentioning someone with @username in a comment once sharing is on.",
      mentionsJson: "[]",
      createdAt: now,
    },
    {
      id: uuid(),
      pageId: welcomePageId,
      userId: userId,
      body: "Thanks @Alex — assigning the first task to you for the walkthrough.",
      mentionsJson: JSON.stringify([{ userId: alexId, label: "Alex" }]),
      createdAt: new Date(now.getTime() + 60000),
    },
  ]);

  for (const step of ONBOARDING_STEPS) {
    await db.insert(onboardingProgress).values({
      id: uuid(),
      userId,
      workspaceId,
      stepName: step,
      completed: false,
      completedAt: null,
    });
  }

  return { workspaceId, welcomePageId };
}
