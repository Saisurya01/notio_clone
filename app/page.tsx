"use client";

import { useCallback, useEffect, useState } from "react";

type Ws = { id: string; name: string };

export default function HomePage() {
  const [ready, setReady] = useState(false);
  const [workspaces, setWorkspaces] = useState<Ws[]>([]);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/session", { credentials: "include" });
    if (!res.ok) return;
    const list = await fetch("/api/workspaces", { credentials: "include" });
    if (!list.ok) return;
    const data = (await list.json()) as { workspaces: Ws[] };
    setWorkspaces(data.workspaces);
    setReady(true);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function createWorkspace() {
    setCreating(true);
    setError(null);
    const res = await fetch("/api/workspaces", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "My workspace" }),
    });
    if (!res.ok) {
      setError("Could not create workspace.");
      setCreating(false);
      return;
    }
    const data = (await res.json()) as { workspaceId: string; welcomePageId: string };
    window.location.href = `/w/${data.workspaceId}/p/${data.welcomePageId}`;
  }

  if (!ready) {
    return (
      <div className="mx-auto max-w-lg px-6 py-24 text-center text-muted">
        Preparing your session…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="mb-2 text-3xl font-semibold tracking-tight">Notio</h1>
      <p className="mb-8 text-muted">
        Notes, tasks, AI, and collaboration in one workspace. Create a workspace to get the
        interactive onboarding page automatically.
      </p>

      <div className="mb-10 rounded-xl border border-border bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">New workspace</h2>
        <p className="mb-4 text-sm text-muted">
          We will pin &quot;Welcome to Your Workspace&quot; (👋) in the sidebar with a guided tour.
        </p>
        <button
          type="button"
          onClick={createWorkspace}
          disabled={creating}
          className="rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
        >
          {creating ? "Creating…" : "Create workspace"}
        </button>
        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
          Your workspaces
        </h2>
        {workspaces.length === 0 ? (
          <p className="text-sm text-muted">No workspaces yet.</p>
        ) : (
          <ul className="space-y-2">
            {workspaces.map((w) => (
              <li key={w.id}>
                <a
                  className="block rounded-lg border border-border bg-white px-4 py-3 text-sm font-medium hover:bg-surface"
                  href={`/w/${w.id}`}
                >
                  {w.name}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
