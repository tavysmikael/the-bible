CREATE TABLE `reading_history` (
	`id` text PRIMARY KEY NOT NULL,
	`book_id` integer NOT NULL,
	`book_name` text NOT NULL,
	`book_slug` text NOT NULL,
	`chapter` integer NOT NULL,
	`verse_count` integer NOT NULL,
	`last_verse` integer NOT NULL,
	`first_read_at` integer NOT NULL,
	`last_read_at` integer NOT NULL,
	`completed_at` integer,
	`visits` integer NOT NULL,
	`seconds_read` real NOT NULL,
	`pinned` integer DEFAULT false NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `reading_history_chapter` ON `reading_history` (`book_id`,`chapter`);--> statement-breakpoint
CREATE TABLE `ribbons` (
	`id` text PRIMARY KEY NOT NULL,
	`book_id` integer NOT NULL,
	`book_name` text NOT NULL,
	`book_slug` text NOT NULL,
	`chapter` integer NOT NULL,
	`verse` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ribbons_book` ON `ribbons` (`book_id`);