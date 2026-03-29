"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Template = { id: string; name: string; createdAt: string | null };

export default function TemplatesPage() {
  const params = useParams<{ workspaceId: string }>();
  const router = useRouter();
  const workspaceId = params.workspaceId;
  const [templates, setTemplates] = useState<Template[]>([]);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/templates", { cache: "no-store", credentials: "include" });
      if (!res.ok) return;
      const data = (await res.json()) as { templates: Template[] };
      setTemplates(data.templates);
    })();
  }, []);

  async function duplicate(id: string) {
    const res = await fetch(`/api/templates/${id}/duplicate`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspaceId }),
    });
    const data = (await res.json()) as { pageId?: string };
    if (data.pageId) router.push(`/w/${workspaceId}/p/${data.pageId}`);
  }

  return (
    <div className="mx-auto max-w-2xl px-8 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Templates</h1>
        <Link className="text-sm text-accent hover:underline" href={`/w/${workspaceId}`}>
          Back
        </Link>
      </div>
      <p className="mb-6 text-sm text-muted">
        Duplicate the onboarding template into your workspace anytime.
      </p>
      <ul className="space-y-3">
        {templates.map((t) => (
          <li
            key={t.id}
            className="flex items-center justify-between rounded-lg border border-border bg-white px-4 py-3"
          >
            <span className="font-medium">{t.name}</span>
            <button
              type="button"
              className="rounded-md bg-ink px-3 py-1.5 text-xs font-medium text-white"
              onClick={() => duplicate(t.id)}
            >
              Duplicate
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
