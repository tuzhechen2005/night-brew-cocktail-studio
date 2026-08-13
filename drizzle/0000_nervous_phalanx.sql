CREATE TABLE `assistant_messages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`session_id` text NOT NULL,
	`role` text NOT NULL,
	`content` text NOT NULL,
	`intent` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `assistant_sessions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_assistant_messages_session_created` ON `assistant_messages` (`session_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `assistant_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`visitor_id` text NOT NULL,
	`title` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_assistant_sessions_visitor_updated` ON `assistant_sessions` (`visitor_id`,`updated_at`);--> statement-breakpoint
CREATE TABLE `cocktail_ingredients` (
	`cocktail_id` text NOT NULL,
	`ingredient_id` integer NOT NULL,
	`amount` real,
	`unit` text,
	`note` text,
	`optional` integer DEFAULT false NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`cocktail_id`, `ingredient_id`),
	FOREIGN KEY (`cocktail_id`) REFERENCES `cocktails`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`ingredient_id`) REFERENCES `ingredients`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE INDEX `idx_cocktail_ingredients_ingredient_id` ON `cocktail_ingredients` (`ingredient_id`);--> statement-breakpoint
CREATE TABLE `cocktails` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`name_zh` text,
	`description` text DEFAULT '' NOT NULL,
	`instructions_json` text DEFAULT '[]' NOT NULL,
	`method` text,
	`glass` text,
	`garnish` text,
	`base_spirit` text,
	`category` text,
	`flavor_json` text DEFAULT '{}' NOT NULL,
	`tags_json` text DEFAULT '[]' NOT NULL,
	`abv` real,
	`is_published` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_cocktails_slug` ON `cocktails` (`slug`);--> statement-breakpoint
CREATE INDEX `idx_cocktails_category_published` ON `cocktails` (`category`,`is_published`);--> statement-breakpoint
CREATE INDEX `idx_cocktails_base_spirit_published` ON `cocktails` (`base_spirit`,`is_published`);--> statement-breakpoint
CREATE TABLE `favorites` (
	`id` text PRIMARY KEY NOT NULL,
	`visitor_id` text NOT NULL,
	`cocktail_id` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`cocktail_id`) REFERENCES `cocktails`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_favorites_visitor_cocktail` ON `favorites` (`visitor_id`,`cocktail_id`);--> statement-breakpoint
CREATE INDEX `idx_favorites_visitor_created` ON `favorites` (`visitor_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `ingredients` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`canonical_name` text NOT NULL,
	`name_zh` text,
	`category` text,
	`alcoholic` integer DEFAULT false NOT NULL,
	`aliases_json` text DEFAULT '[]' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_ingredients_canonical_name` ON `ingredients` (`canonical_name`);--> statement-breakpoint
PRAGMA optimize;
