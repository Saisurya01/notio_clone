export const ONBOARDING_STEPS = [
  "create_first_page",
  "add_task",
  "use_ai",
  "invite_teammate",
] as const;

export type OnboardingStepName = (typeof ONBOARDING_STEPS)[number];

export const ONBOARDING_STEP_LABELS: Record<OnboardingStepName, string> = {
  create_first_page: "Create your first page",
  add_task: "Add a task",
  use_ai: "Use AI assistant",
  invite_teammate: "Invite a teammate",
};
