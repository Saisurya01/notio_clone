"use client";

import { useCallback, useEffect, useState } from "react";

type TaskRow = {
  id: string;
  name: string;
  status: string;
  priority: string;
  dueDate: string | null;
};

const STATUSES = ["todo", "in_progress", "done"] as const;
const LABEL: Record<string, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
};

export function TaskDatabase({
  workspaceId,
  databaseId,
}: {
  workspaceId: string;
  databaseId: string;
}) {
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [view, setView] = useState<"table" | "board">("table");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const res = await fetch(`/api/workspaces/${workspaceId}/tasks/${databaseId}/items`, {
      cache: "no-store",
      credentials: "include",
    });
    if (!res.ok) return;
    const data = (await res.json()) as { tasks: TaskRow[] };
    setTasks(data.tasks);
    setLoading(false);
  }, [workspaceId, databaseId]);

  useEffect(() => {
    load();
  }, [load]);

  async function patchTask(id: string, patch: Partial<TaskRow>) {
    await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    await load();
  }

  async function addTask() {
    await fetch(`/api/workspaces/${workspaceId}/tasks/${databaseId}`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "New task" }),
    });
    await load();
  }

  if (loading) {
    return <div className="text-sm text-muted">Loading tasks…</div>;
  }

  return (
    <div className="rounded-lg border border-border bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
        <div className="flex gap-1 rounded-md bg-surface p-1 text-sm">
          <button
            type="button"
            className={`rounded px-2 py-1 ${view === "table" ? "bg-white shadow-sm" : ""}`}
            onClick={() => setView("table")}
          >
            Table
          </button>
          <button
            type="button"
            className={`rounded px-2 py-1 ${view === "board" ? "bg-white shadow-sm" : ""}`}
            onClick={() => setView("board")}
          >
            Board
          </button>
        </div>
        <button
          type="button"
          onClick={addTask}
          className="rounded-md bg-ink px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
        >
          New task
        </button>
      </div>

      {view === "table" ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-surface text-xs uppercase text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Task</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Priority</th>
                <th className="px-3 py-2 font-medium">Due</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id} className="border-t border-border">
                  <td className="px-3 py-2">
                    <input
                      className="w-full rounded border border-transparent bg-transparent px-1 py-0.5 hover:border-border focus:border-accent"
                      value={t.name}
                      onChange={(e) =>
                        setTasks((prev) =>
                          prev.map((x) => (x.id === t.id ? { ...x, name: e.target.value } : x))
                        )
                      }
                      onBlur={(e) => patchTask(t.id, { name: e.currentTarget.value })}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <select
                      className="rounded border border-border bg-white px-2 py-1 text-sm"
                      value={t.status}
                      onChange={(e) => patchTask(t.id, { status: e.target.value })}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {LABEL[s]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <select
                      className="rounded border border-border bg-white px-2 py-1 text-sm"
                      value={t.priority}
                      onChange={(e) => patchTask(t.id, { priority: e.target.value })}
                    >
                      {["low", "medium", "high"].map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2 text-muted">{t.dueDate ? t.dueDate : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-3 p-3 md:grid-cols-3">
          {STATUSES.map((col) => (
            <div key={col} className="rounded-md bg-surface p-2">
              <div className="mb-2 text-xs font-semibold text-muted">{LABEL[col]}</div>
              <div className="space-y-2">
                {tasks
                  .filter((t) => t.status === col)
                  .map((t) => (
                    <div
                      key={t.id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData("taskId", t.id)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const id = e.dataTransfer.getData("taskId");
                        if (id) patchTask(id, { status: col });
                      }}
                      className="cursor-grab rounded border border-border bg-white px-2 py-2 text-sm shadow-sm"
                    >
                      {t.name}
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
