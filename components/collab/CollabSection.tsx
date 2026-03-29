"use client";

import { useEffect, useState } from "react";

type Row = {
  id: string;
  body: string;
  authorName: string;
  mentionsJson: string;
  createdAt: string | null;
};

export function CollabSection({
  pageId,
  workspaceId,
}: {
  pageId: string;
  workspaceId: string;
}) {
  const [rows, setRows] = useState<Row[]>([]);

  async function markInviteDone() {
    await fetch(`/api/workspaces/${workspaceId}/onboarding`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stepName: "invite_teammate", completed: true }),
    });
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/pages/${pageId}/comments`, {
        cache: "no-store",
        credentials: "include",
      });
      if (!res.ok) return;
      const data = (await res.json()) as { comments: Row[] };
      if (!cancelled) setRows(data.comments);
    })();
    return () => {
      cancelled = true;
    };
  }, [pageId]);

  return (
    <div className="space-y-3 rounded-lg border border-border bg-white p-4">
      <div className="text-xs font-semibold uppercase tracking-wide text-muted">
        Sample comments & mentions
      </div>
      <ul className="space-y-3">
        {rows.map((c) => (
          <li key={c.id} className="rounded-md border border-border bg-surface px-3 py-2 text-sm">
            <div className="mb-1 text-xs text-muted">{c.authorName}</div>
            <div>{c.body}</div>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={markInviteDone}
          className="rounded-md border border-border bg-white px-3 py-1.5 text-xs font-medium hover:bg-surface"
        >
          I invited a teammate (mark step done)
        </button>
      </div>
      <p className="text-xs text-muted">
        Sharing: invite collaborators from your app’s share dialog when available. Mentions use
        @display names; assign tasks from the task row or board cards.
      </p>
    </div>
  );
}
