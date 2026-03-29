export type Block =
  | { id: string; type: "paragraph"; content: string }
  | { id: string; type: "heading"; level: 1 | 2 | 3; content: string }
  | { id: string; type: "bullet"; content: string }
  | { id: string; type: "checklist"; content: string; checked: boolean }
  | { id: string; type: "toggle"; title: string; children: Block[] }
  | { id: string; type: "divider" }
  | { id: string; type: "callout"; emoji: string; content: string }
  | { id: string; type: "child_pages"; title: string; pageIds: string[] }
  | { id: string; type: "database"; databaseId: string }
  | { id: string; type: "ai_section" }
  | { id: string; type: "collab_section" }
  | { id: string; type: "tips_section" }
  | { id: string; type: "onboarding_checklist" };

export function parseBlocks(json: string): Block[] {
  try {
    const data = JSON.parse(json) as unknown;
    if (!Array.isArray(data)) return [];
    return data as Block[];
  } catch {
    return [];
  }
}

export function stringifyBlocks(blocks: Block[]): string {
  return JSON.stringify(blocks);
}
