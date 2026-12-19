CREATE TABLE `verse_study` (
	`id` text PRIMARY KEY NOT NULL,
	`book_id` integer NOT NULL,
	`book_name` text NOT NULL,
	`book_slug` text NOT NULL,
	`chapter` integer NOT NULL,
	`verse` integer NOT NULL,
	`verse_text` text NOT NULL,
	`favorite` integer DEFAULT false NOT NULL,
	`highlight` text,
	`note` text DEFAULT '' NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `verse_study_reference` ON `verse_study` (`book_id`,`chapter`,`verse`);