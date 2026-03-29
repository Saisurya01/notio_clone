import type { Block } from "@/lib/types/blocks";
import { v4 as uuid } from "uuid";

export type WelcomeIds = {
  childPageIds: string[];
  databaseId: string;
};

/** Stable block tree for the welcome page; injects real page/database ids. */
export function buildWelcomeBlocks(ids: WelcomeIds): Block[] {
  const [p1, p2] = ids.childPageIds;

  const toggleBlocks: Block[] = [
    {
      id: uuid(),
      type: "paragraph",
      content: "Click the arrow to collapse or expand this section.",
    },
  ];

  return [
    { id: uuid(), type: "onboarding_checklist" },
    {
      id: uuid(),
      type: "heading",
      level: 1,
      content: "Welcome",
    },
    {
      id: uuid(),
      type: "paragraph",
      content:
        "This workspace brings notes, tasks, AI, and collaboration together. Use this page as a hands-on tour—everything here is editable.",
    },
    {
      id: uuid(),
      type: "callout",
      emoji: "💡",
      content:
        "Core idea: write in pages, organize with blocks, track work in databases, and loop in your team when you are ready.",
    },
    { id: uuid(), type: "divider" },
    {
      id: uuid(),
      type: "heading",
      level: 2,
      content: "How pages work",
    },
    {
      id: uuid(),
      type: "paragraph",
      content:
        "Pages can contain subpages. Open the samples below—they are real pages in your workspace.",
    },
    {
      id: uuid(),
      type: "child_pages",
      title: "Example subpages",
      pageIds: [p1, p2],
    },
    { id: uuid(), type: "divider" },
    {
      id: uuid(),
      type: "heading",
      level: 2,
      content: "Block editor guide",
    },
    {
      id: uuid(),
      type: "paragraph",
      content:
        "Blocks are the building blocks of every page. Type / anywhere to open the command menu (like Notion).",
    },
    {
      id: uuid(),
      type: "heading",
      level: 3,
      content: "Sample heading",
    },
    {
      id: uuid(),
      type: "paragraph",
      content: "This is a text block. Click and edit freely.",
    },
    {
      id: uuid(),
      type: "bullet",
      content: "Bullet list item one",
    },
    {
      id: uuid(),
      type: "bullet",
      content: "Bullet list item two",
    },
    {
      id: uuid(),
      type: "checklist",
      content: "Checklist item (try checking it off)",
      checked: false,
    },
    {
      id: uuid(),
      type: "toggle",
      title: "Toggle block",
      children: toggleBlocks,
    },
    { id: uuid(), type: "divider" },
    {
      id: uuid(),
      type: "heading",
      level: 2,
      content: "Task & database system",
    },
    {
      id: uuid(),
      type: "paragraph",
      content:
        "Below is a sample task database. Switch between table and board views. Tasks are stored in your workspace database.",
    },
    {
      id: uuid(),
      type: "database",
      databaseId: ids.databaseId,
    },
    { id: uuid(), type: "divider" },
    {
      id: uuid(),
      type: "heading",
      level: 2,
      content: "AI features",
    },
    {
      id: uuid(),
      type: "paragraph",
      content:
        "Connect your OpenAI API key (OPENAI_API_KEY) to enable summarization, expansion, and turning notes into tasks.",
    },
    { id: uuid(), type: "ai_section" },
    { id: uuid(), type: "divider" },
    {
      id: uuid(),
      type: "heading",
      level: 2,
      content: "Collaboration",
    },
    {
      id: uuid(),
      type: "paragraph",
      content:
        "Share pages with your team, mention people with @username, and assign owners on tasks. Sample thread below.",
    },
    { id: uuid(), type: "collab_section" },
    { id: uuid(), type: "divider" },
    {
      id: uuid(),
      type: "heading",
      level: 2,
      content: "Tips & shortcuts",
    },
    { id: uuid(), type: "tips_section" },
  ];
}

export function templatePayloadFromBlocks(blocks: Block[]): object {
  return { version: 1, blocks };
}
