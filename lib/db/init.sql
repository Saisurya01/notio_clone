PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS `users` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `email` text,
  `created_at` integer NOT NULL DEFAULT (unixepoch() * 1000)
);

CREATE TABLE IF NOT EXISTS `workspaces` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `created_at` integer NOT NULL DEFAULT (unixepoch() * 1000)
);

CREATE TABLE IF NOT EXISTS `workspace_members` (
  `user_id` text NOT NULL,
  `workspace_id` text NOT NULL,
  `role` text NOT NULL DEFAULT 'member',
  `onboarding_completed_at` integer,
  PRIMARY KEY (`user_id`, `workspace_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION,
  FOREIGN KEY (`workspace_id`) REFERENCES `workspaces`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE TABLE IF NOT EXISTS `pages` (
  `id` text PRIMARY KEY NOT NULL,
  `workspace_id` text NOT NULL,
  `title` text NOT NULL,
  `icon` text,
  `parent_id` text,
  `blocks_json` text NOT NULL DEFAULT '[]',
  `sidebar_position` integer,
  `is_pinned_sidebar` integer NOT NULL DEFAULT 0,
  `created_at` integer NOT NULL DEFAULT (unixepoch() * 1000),
  `updated_at` integer NOT NULL DEFAULT (unixepoch() * 1000),
  FOREIGN KEY (`workspace_id`) REFERENCES `workspaces`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION,
  FOREIGN KEY (`parent_id`) REFERENCES `pages`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE INDEX IF NOT EXISTS `pages_workspace_idx` ON `pages` (`workspace_id`);
CREATE INDEX IF NOT EXISTS `pages_parent_idx` ON `pages` (`parent_id`);

CREATE TABLE IF NOT EXISTS `task_databases` (
  `id` text PRIMARY KEY NOT NULL,
  `workspace_id` text NOT NULL,
  `page_id` text,
  `name` text NOT NULL,
  `created_at` integer NOT NULL DEFAULT (unixepoch() * 1000),
  FOREIGN KEY (`workspace_id`) REFERENCES `workspaces`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION,
  FOREIGN KEY (`page_id`) REFERENCES `pages`(`id`) ON DELETE SET NULL ON UPDATE NO ACTION
);

CREATE TABLE IF NOT EXISTS `tasks` (
  `id` text PRIMARY KEY NOT NULL,
  `database_id` text NOT NULL,
  `name` text NOT NULL,
  `status` text NOT NULL DEFAULT 'todo',
  `priority` text NOT NULL DEFAULT 'medium',
  `due_date` text,
  `assignee_id` text,
  `order_index` integer NOT NULL DEFAULT 0,
  `created_at` integer NOT NULL DEFAULT (unixepoch() * 1000),
  FOREIGN KEY (`database_id`) REFERENCES `task_databases`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION,
  FOREIGN KEY (`assignee_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE NO ACTION
);

CREATE INDEX IF NOT EXISTS `tasks_database_idx` ON `tasks` (`database_id`);

CREATE TABLE IF NOT EXISTS `comments` (
  `id` text PRIMARY KEY NOT NULL,
  `page_id` text NOT NULL,
  `user_id` text NOT NULL,
  `body` text NOT NULL,
  `mentions_json` text NOT NULL DEFAULT '[]',
  `created_at` integer NOT NULL DEFAULT (unixepoch() * 1000),
  FOREIGN KEY (`page_id`) REFERENCES `pages`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE INDEX IF NOT EXISTS `comments_page_idx` ON `comments` (`page_id`);

CREATE TABLE IF NOT EXISTS `onboarding_progress` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `workspace_id` text NOT NULL,
  `step_name` text NOT NULL,
  `completed` integer NOT NULL DEFAULT 0,
  `completed_at` integer,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION,
  FOREIGN KEY (`workspace_id`) REFERENCES `workspaces`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE UNIQUE INDEX IF NOT EXISTS `onboarding_progress_user_ws_step` ON `onboarding_progress` (`user_id`, `workspace_id`, `step_name`);
CREATE INDEX IF NOT EXISTS `onboarding_progress_ws_user` ON `onboarding_progress` (`workspace_id`, `user_id`);

CREATE TABLE IF NOT EXISTS `templates` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `content_json` text NOT NULL,
  `created_at` integer NOT NULL DEFAULT (unixepoch() * 1000)
);
