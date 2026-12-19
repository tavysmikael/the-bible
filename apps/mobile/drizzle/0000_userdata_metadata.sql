CREATE TABLE `app_meta` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);

--> statement-breakpoint
INSERT INTO app_meta (key, value) VALUES ('format', '1');
