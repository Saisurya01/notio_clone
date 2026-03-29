"use client";

import { AiSection } from "@/components/ai/AiSection";
import { CollabSection } from "@/components/collab/CollabSection";
import { OnboardingChecklist } from "@/components/onboarding/OnboardingChecklist";
import { TaskDatabase } from "@/components/tasks/TaskDatabase";
import { TipsSection } from "@/components/tips/TipsSection";
import type { Block } from "@/lib/types/blocks";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

function HeadingEditable({
  tag: Tag,
  className,
  text,
  onCommit,
}: {
  tag: "h1" | "h2" | "h3";
  className: string;
  text: string;
  onCommit: (t: string) => void;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.innerText !== text) el.innerText = text;
  }, [text]);
  return (
    <Tag
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      className={`${className} outline-none`}
      onBlur={(e) => onCommit(e.currentTarget.innerText)}
    />
  );
}

function EditablePlain({
  initial,
  className,
  onCommit,
  as: Tag = "div",
}: {
  initial: string;
  className?: string;
  onCommit: (t: string) => void;
  as?: "div" | "span";
}) {
  const ref = useRef<HTMLDivElement | HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.innerText !== initial) el.innerText = initial;
  }, [initial]);
  return (
    <Tag
      ref={ref as never}
      contentEditable
      suppressContentEditableWarning
      className={className}
      onBlur={(e) => onCommit(e.currentTarget.innerText)}
    />
  );
}

function Paragraph({
  initial,
  onCommit,
}: {
  initial: string;
  onCommit: (v: string) => void;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (ref.current && ref.current.innerText !== initial) {
      ref.current.innerText = initial;
    }
  }, [initial]);
  return (
    <p
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      className="min-h-[1.5rem] whitespace-pre-wrap outline-none"
      data-placeholder="Write something, or type / for commands"
      onBlur={(e) => onCommit(e.currentTarget.innerText)}
    />
  );
}

export function BlockEditor({
  workspaceId,
  pageId,
  initialBlocks,
  pageTitleMap,
}: {
  workspaceId: string;
  pageId: string;
  initialBlocks: Block[];
  pageTitleMap: Record<string, { title: string; icon: string | null }>;
}) {
  const [blocks, setBlocks] = useState<Block[]>(initialBlocks);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persist = useCallback(
    async (next: Block[]) => {
      await fetch(`/api/pages/${pageId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blocksJson: JSON.stringify(next) }),
      });
    },
    [pageId]
  );

  const scheduleSave = useCallback(
    (next: Block[]) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        void persist(next);
      }, 500);
    },
    [persist]
  );

  const updateBlock = useCallback(
    (id: string, fn: (b: Block) => Block) => {
      setBlocks((prev) => {
        const walk = (list: Block[]): Block[] =>
          list.map((b) => {
            if (b.id === id) return fn(b);
            if (b.type === "toggle") {
              return { ...b, children: walk(b.children) };
            }
            return b;
          });
        const next = walk(prev);
        scheduleSave(next);
        return next;
      });
    },
    [scheduleSave]
  );

  const rows = useMemo(
    () =>
      blocks.map((b) => (
        <BlockRow
          key={b.id}
          block={b}
          workspaceId={workspaceId}
          pageId={pageId}
          pageTitleMap={pageTitleMap}
          updateBlock={updateBlock}
        />
      )),
    [blocks, pageId, pageTitleMap, updateBlock, workspaceId]
  );

  return (
    <div className="mx-auto max-w-3xl space-y-3 pb-24 pt-2">
      <p className="text-xs text-muted">
        Tip: type{" "}
        <kbd className="rounded bg-white px-1 font-mono shadow-sm">/</kbd> in a paragraph to open
        commands (browser focus must be in the page).
      </p>
      {rows}
    </div>
  );
}

function BlockRow({
  block,
  workspaceId,
  pageId,
  pageTitleMap,
  updateBlock,
}: {
  block: Block;
  workspaceId: string;
  pageId: string;
  pageTitleMap: Record<string, { title: string; icon: string | null }>;
  updateBlock: (id: string, fn: (b: Block) => Block) => void;
}) {
  switch (block.type) {
    case "onboarding_checklist":
      return <OnboardingChecklist workspaceId={workspaceId} />;
    case "paragraph":
      return (
        <Paragraph
          initial={block.content}
          onCommit={(v) =>
            updateBlock(block.id, (b) =>
              b.type === "paragraph" ? { ...b, content: v } : b
            )
          }
        />
      );
    case "heading": {
      const Tag = `h${block.level}` as "h1" | "h2" | "h3";
      const sizes = {
        1: "text-3xl font-bold",
        2: "text-2xl font-semibold",
        3: "text-xl font-semibold",
      };
      return (
        <HeadingEditable
          tag={Tag}
          className={sizes[block.level]}
          text={block.content}
          onCommit={(t) =>
            updateBlock(block.id, (b) => (b.type === "heading" ? { ...b, content: t } : b))
          }
        />
      );
    }
    case "bullet":
      return (
        <div className="flex gap-2">
          <span className="select-none text-muted">•</span>
          <EditablePlain
            as="div"
            initial={block.content}
            className="min-h-[1.25rem] flex-1 whitespace-pre-wrap outline-none"
            onCommit={(t) =>
              updateBlock(block.id, (b) => (b.type === "bullet" ? { ...b, content: t } : b))
            }
          />
        </div>
      );
    case "checklist":
      return (
        <label className="flex cursor-pointer items-start gap-2">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 rounded border-border"
            checked={block.checked}
            onChange={(e) =>
              updateBlock(block.id, (b) =>
                b.type === "checklist" ? { ...b, checked: e.target.checked } : b
              )
            }
          />
          <EditablePlain
            as="span"
            initial={block.content}
            className="min-h-[1.25rem] flex-1 whitespace-pre-wrap outline-none"
            onCommit={(t) =>
              updateBlock(block.id, (b) => (b.type === "checklist" ? { ...b, content: t } : b))
            }
          />
        </label>
      );
    case "toggle": {
      const [open, setOpen] = useState(true);
      return (
        <div className="rounded-md border border-border bg-white">
          <button
            type="button"
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
          >
            <span className="text-muted">{open ? "▼" : "▶"}</span>
            <span className="flex-1" onClick={(e) => e.stopPropagation()}>
              <EditablePlain
                as="span"
                initial={block.title}
                className="outline-none"
                onCommit={(t) =>
                  updateBlock(block.id, (b) => (b.type === "toggle" ? { ...b, title: t } : b))
                }
              />
            </span>
          </button>
          {open && (
            <div className="space-y-2 border-t border-border px-3 py-2">
              {block.children.map((ch) => (
                <BlockRow
                  key={ch.id}
                  block={ch}
                  workspaceId={workspaceId}
                  pageId={pageId}
                  pageTitleMap={pageTitleMap}
                  updateBlock={updateBlock}
                />
              ))}
            </div>
          )}
        </div>
      );
    }
    case "divider":
      return <hr className="border-border" />;
    case "callout":
      return (
        <div className="flex gap-3 rounded-lg border border-border bg-callout px-4 py-3 text-sm">
          <span className="text-lg">{block.emoji}</span>
          <EditablePlain
            initial={block.content}
            className="min-h-[1.25rem] flex-1 whitespace-pre-wrap outline-none"
            onCommit={(t) =>
              updateBlock(block.id, (b) => (b.type === "callout" ? { ...b, content: t } : b))
            }
          />
        </div>
      );
    case "child_pages":
      return (
        <div className="rounded-lg border border-border bg-white p-3">
          <div className="mb-2 text-sm font-semibold">{block.title}</div>
          <ul className="space-y-1">
            {block.pageIds.map((pid) => {
              const meta = pageTitleMap[pid];
              return (
                <li key={pid}>
                  <Link
                    className="text-accent underline-offset-2 hover:underline"
                    href={`/w/${workspaceId}/p/${pid}`}
                  >
                    {meta?.icon ? `${meta.icon} ` : ""}
                    {meta?.title ?? "Page"}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      );
    case "database":
      return <TaskDatabase workspaceId={workspaceId} databaseId={block.databaseId} />;
    case "ai_section":
      return <AiSection workspaceId={workspaceId} />;
    case "collab_section":
      return <CollabSection pageId={pageId} workspaceId={workspaceId} />;
    case "tips_section":
      return <TipsSection />;
    default:
      return null;
  }
}
