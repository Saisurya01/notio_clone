"use client";

import { useState } from "react";

export function AiSection({
  workspaceId,
}: {
  workspaceId: string;
}) {
  const [text, setText] = useState(
    "Meeting recap: we aligned on shipping onboarding first, then polish."
  );
  const [out, setOut] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: "summarize" | "expand" | "notes_to_tasks") {
    setLoading(true);
    setError(null);
    setOut(null);
    const res = await fetch("/api/ai", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, text, workspaceId }),
    });
    const data = (await res.json()) as { result?: string; error?: string; hint?: string };
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? data.hint ?? "Request failed");
      return;
    }
    setOut(data.result ?? "");
  }

  return (
    <div className="space-y-3 rounded-lg border border-border bg-white p-4">
      <label className="block text-xs font-semibold uppercase tracking-wide text-muted">
        Sample note
      </label>
      <textarea
        className="min-h-[96px] w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent/40"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-white hover:opacity-90"
          onClick={() => run("summarize")}
          disabled={loading}
        >
          Summarize
        </button>
        <button
          type="button"
          className="rounded-md border border-border bg-white px-3 py-1.5 text-sm hover:bg-surface"
          onClick={() => run("expand")}
          disabled={loading}
        >
          Expand notes
        </button>
        <button
          type="button"
          className="rounded-md border border-border bg-white px-3 py-1.5 text-sm hover:bg-surface"
          onClick={() => run("notes_to_tasks")}
          disabled={loading}
        >
          Convert to tasks (JSON)
        </button>
      </div>
      {loading && <p className="text-sm text-muted">Calling AI…</p>}
      {error && (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">{error}</p>
      )}
      {out && (
        <pre className="whitespace-pre-wrap rounded-md bg-surface px-3 py-2 text-sm">{out}</pre>
      )}
    </div>
  );
}
