"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function PageHeader({
  workspaceId,
  pageId,
  initialTitle,
  initialIcon,
}: {
  workspaceId: string;
  pageId: string;
  initialTitle: string;
  initialIcon: string | null;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [icon, setIcon] = useState(initialIcon ?? "");

  async function save(patch: { title?: string; icon?: string | null }) {
    await fetch(`/api/pages/${pageId}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-surface/90 px-8 py-4 backdrop-blur">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3">
        <input
          className="w-14 rounded border border-border bg-white px-2 py-1 text-center text-lg"
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          onBlur={() => save({ icon: icon.trim() || null })}
          aria-label="Page icon"
        />
        <input
          className="min-w-[200px] flex-1 rounded border border-transparent bg-transparent text-2xl font-semibold outline-none focus:border-border"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => save({ title })}
        />
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            className="rounded-md border border-border bg-white px-3 py-1.5 text-xs text-muted"
            title="Sharing UI placeholder"
          >
            Share
          </button>
          <button
            type="button"
            className="rounded-md bg-ink px-3 py-1.5 text-xs font-medium text-white"
            onClick={async () => {
              const res = await fetch(`/api/workspaces/${workspaceId}/pages`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: "Untitled", parentId: null }),
              });
              const data = (await res.json()) as { id?: string };
              if (data.id) router.push(`/w/${workspaceId}/p/${data.id}`);
            }}
          >
            New page
          </button>
        </div>
      </div>
    </header>
  );
}
