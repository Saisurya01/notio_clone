"use client";

import { ONBOARDING_STEP_LABELS, type OnboardingStepName } from "@/lib/onboarding/steps";
import { useEffect, useState } from "react";

type Step = { name: OnboardingStepName; completed: boolean };

export function OnboardingChecklist({
  workspaceId,
}: {
  workspaceId: string;
}) {
  const [steps, setSteps] = useState<Step[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const res = await fetch(`/api/workspaces/${workspaceId}/onboarding`, {
      cache: "no-store",
      credentials: "include",
    });
    if (!res.ok) return;
    const data = (await res.json()) as { steps: { name: OnboardingStepName; completed: boolean }[] };
    setSteps(data.steps);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [workspaceId]);

  async function toggle(step: OnboardingStepName, completed: boolean) {
    await fetch(`/api/workspaces/${workspaceId}/onboarding`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stepName: step, completed }),
    });
    await load();
  }

  if (loading) {
    return (
      <div className="rounded-lg border border-border bg-white px-4 py-3 text-sm text-muted">
        Loading checklist…
      </div>
    );
  }

  return (
    <div
      className="rounded-lg border border-border bg-white px-4 py-3 shadow-sm"
      title="Your onboarding progress is saved per workspace."
    >
      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
        Getting started
      </div>
      <ul className="space-y-2">
        {steps.map((s) => (
          <li key={s.name} className="flex items-start gap-2">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 rounded border-border text-accent focus:ring-accent"
              checked={s.completed}
              onChange={(e) => toggle(s.name, e.target.checked)}
              aria-label={ONBOARDING_STEP_LABELS[s.name]}
            />
            <span className={s.completed ? "text-muted line-through" : ""}>
              {ONBOARDING_STEP_LABELS[s.name]}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted">
        Complete all items to mark onboarding done for this workspace.
      </p>
    </div>
  );
}
