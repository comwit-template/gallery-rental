CREATE TABLE `booking_questions` (
	`id` text PRIMARY KEY NOT NULL,
	`label` text NOT NULL,
	`kind` text NOT NULL,
	`options` text DEFAULT '[]' NOT NULL,
	`required` integer DEFAULT false NOT NULL,
	`position` integer NOT NULL,
	`deleted_at` integer,
	`seed_key` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `booking_questions_seed_key_unique` ON `booking_questions` (`seed_key`);--> statement-breakpoint
CREATE TABLE `bookings` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`resource_ids` text NOT NULL,
	`resource_names` text NOT NULL,
	`starts_at` text NOT NULL,
	`ends_at` text NOT NULL,
	`setup_days` integer DEFAULT 0 NOT NULL,
	`teardown_days` integer DEFAULT 0 NOT NULL,
	`layout` text DEFAULT '[]' NOT NULL,
	`status` text NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`memo` text DEFAULT '' NOT NULL,
	`answers` text DEFAULT '[]' NOT NULL,
	`lines` text NOT NULL,
	`total` integer NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`consented_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `bookings_code_uq` ON `bookings` (`code`);--> statement-breakpoint
CREATE INDEX `bookings_status_idx` ON `bookings` (`status`,`starts_at`,`id`);--> statement-breakpoint
CREATE INDEX `bookings_start_idx` ON `bookings` (`starts_at`,`id`);--> statement-breakpoint
CREATE INDEX `bookings_created_idx` ON `bookings` (`created_at`);--> statement-breakpoint
CREATE INDEX `bookings_phone_idx` ON `bookings` (`phone`,`created_at`);--> statement-breakpoint
CREATE TABLE `resource_blocks` (
	`id` text PRIMARY KEY NOT NULL,
	`resource_id` text NOT NULL,
	`starts_at` text NOT NULL,
	`ends_at` text NOT NULL,
	`reason` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`resource_id`) REFERENCES `resources`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `resource_blocks_start_idx` ON `resource_blocks` (`resource_id`,`starts_at`);--> statement-breakpoint
CREATE TABLE `resource_rates` (
	`resource_id` text NOT NULL,
	`day` text NOT NULL,
	`open` integer DEFAULT true NOT NULL,
	`price` integer NOT NULL,
	PRIMARY KEY(`resource_id`, `day`),
	FOREIGN KEY (`resource_id`) REFERENCES `resources`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `resource_slots` (
	`resource_id` text NOT NULL,
	`slot` text NOT NULL,
	`booking_id` text,
	`block_id` text,
	PRIMARY KEY(`resource_id`, `slot`),
	FOREIGN KEY (`resource_id`) REFERENCES `resources`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`block_id`) REFERENCES `resource_blocks`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `resource_slots_booking_idx` ON `resource_slots` (`booking_id`);--> statement-breakpoint
CREATE INDEX `resource_slots_block_idx` ON `resource_slots` (`block_id`);--> statement-breakpoint
CREATE TABLE `resources` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`unit` text NOT NULL,
	`position` integer NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	`min_length` integer DEFAULT 1 NOT NULL,
	`max_length` integer DEFAULT 1 NOT NULL,
	`content` text NOT NULL,
	`seed_key` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `resources_seed_key_unique` ON `resources` (`seed_key`);--> statement-breakpoint
CREATE UNIQUE INDEX `resources_slug_uq` ON `resources` (`slug`);--> statement-breakpoint
CREATE INDEX `resources_position_idx` ON `resources` (`active`,`position`,`id`);--> statement-breakpoint
CREATE TABLE `site_settings` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`content` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `site_settings_slug_uq` ON `site_settings` (`slug`);--> statement-breakpoint
CREATE TABLE `admin_auth__account` (
	`id` text PRIMARY KEY NOT NULL,
	`accountId` text NOT NULL,
	`providerId` text NOT NULL,
	`userId` text NOT NULL,
	`accessToken` text,
	`refreshToken` text,
	`idToken` text,
	`accessTokenExpiresAt` integer,
	`refreshTokenExpiresAt` integer,
	`scope` text,
	`password` text,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `admin_auth__user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `admin_auth_account_user_idx` ON `admin_auth__account` (`userId`);--> statement-breakpoint
CREATE UNIQUE INDEX `admin_auth_account_provider_uq` ON `admin_auth__account` (`providerId`,`accountId`);--> statement-breakpoint
CREATE TABLE `admin_auth__session` (
	`id` text PRIMARY KEY NOT NULL,
	`expiresAt` integer NOT NULL,
	`token` text NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	`ipAddress` text,
	`userAgent` text,
	`userId` text NOT NULL,
	`impersonatedBy` text,
	FOREIGN KEY (`userId`) REFERENCES `admin_auth__user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_auth__session_token_unique` ON `admin_auth__session` (`token`);--> statement-breakpoint
CREATE INDEX `admin_auth_session_user_idx` ON `admin_auth__session` (`userId`);--> statement-breakpoint
CREATE INDEX `admin_auth_session_expiry_idx` ON `admin_auth__session` (`expiresAt`);--> statement-breakpoint
CREATE TABLE `admin_auth__user` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text,
	`email` text NOT NULL,
	`emailVerified` integer NOT NULL,
	`image` text,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	`role` text,
	`banned` integer DEFAULT false,
	`banReason` text,
	`banExpires` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_auth__user_email_unique` ON `admin_auth__user` (`email`);--> statement-breakpoint
CREATE INDEX `admin_auth_user_created_idx` ON `admin_auth__user` (`createdAt`);--> statement-breakpoint
CREATE TABLE `admin_auth__verification` (
	`id` text PRIMARY KEY NOT NULL,
	`identifier` text NOT NULL,
	`value` text NOT NULL,
	`expiresAt` integer NOT NULL,
	`createdAt` integer,
	`updatedAt` integer
);
--> statement-breakpoint
CREATE INDEX `admin_auth_verification_identifier_idx` ON `admin_auth__verification` (`identifier`);