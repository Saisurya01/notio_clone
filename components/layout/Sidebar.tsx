"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

export type SidebarPage = {
  id: string;
  title: string;
  icon: string | null;
  parentId: string | null;
  sidebarPosition: number | null;
  isPinnedSidebar: boolean;
};

export function Sidebar({
  workspaceId,
  initialPages,
}: {
  workspaceId: string;
  initialPages: SidebarPage[];
}) {
  const pathname = usePathname();
  const sorted = useMemo(() => {
    const copy = [...initialPages];
    copy.sort((a, b) => {
      if (a.isPinnedSidebar !== b.isPinnedSidebar) return a.isPinnedSidebar ? -1 : 1;
      const ap = a.sidebarPosition ?? 9999;
      const bp = b.sidebarPosition ?? 9999;
      if (ap !== bp) return ap - bp;
      return a.title.localeCompare(b.title);
    });
    return copy;
  }, [initialPages]);

  return (
    <aside className="flex w-64 flex-col border-r border-border bg-white">
      <div className="border-b border-border px-3 py-3">
        <Link href="/" className="text-xs text-muted hover:text-ink">
          ← Workspaces
        </Link>
        <div className="mt-2 text-sm font-semibold">Pages</div>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-2">
        {sorted.map((p) => {
          const href = `/w/${workspaceId}/p/${p.id}`;
          const active = pathname === href;
          return (
            <Link
              key={p.id}
              href={href}
              className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm ${
                active ? "bg-surface font-medium" : "hover:bg-surface/80"
              }`}
            >
              <span className="truncate">
                {p.icon ? `${p.icon} ` : ""}
                {p.title}
              </span>
              {p.isPinnedSidebar ? (
                <span className="ml-auto text-[10px] uppercase text-muted">Pinned</span>
              ) : null}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border p-2">
        <Link
          className="block rounded-md px-2 py-1.5 text-sm text-muted hover:bg-surface"
          href={`/w/${workspaceId}/templates`}
        >
          Templates
        </Link>
      </div>
    </aside>
  );
}
