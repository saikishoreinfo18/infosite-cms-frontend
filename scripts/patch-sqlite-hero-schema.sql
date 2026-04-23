-- Optional: upgrade an OLD SQLite DB in place after Hero block schema changes.
-- If you already see "index ... already exists" or other push errors, do NOT use this;
-- run: node scripts/reset-sqlite-db.mjs && pnpm run seed:legacy

DROP TABLE IF EXISTS `__new_pages_blocks_hero_ctas`;
DROP TABLE IF EXISTS `__new_services_blocks_hero_ctas`;
DROP TABLE IF EXISTS `__new_home_page_blocks_hero_ctas`;
DROP TABLE IF EXISTS `__new_pages_blocks_hero`;
DROP TABLE IF EXISTS `__new_services_blocks_hero`;
DROP TABLE IF EXISTS `__new_home_page_blocks_hero`;

-- CTAs: button variant (matches Payload default v5-primary)
ALTER TABLE `pages_blocks_hero_ctas` ADD COLUMN `variant` text DEFAULT 'v5-primary';
ALTER TABLE `services_blocks_hero_ctas` ADD COLUMN `variant` text DEFAULT 'v5-primary';
ALTER TABLE `home_page_blocks_hero_ctas` ADD COLUMN `variant` text DEFAULT 'v5-primary';

-- Hero block row fields (inner hero / CMS)
ALTER TABLE `pages_blocks_hero` ADD COLUMN `overlay` text DEFAULT 'v5';
ALTER TABLE `pages_blocks_hero` ADD COLUMN `title_is_html` integer DEFAULT 0;
ALTER TABLE `pages_blocks_hero` ADD COLUMN `hero_title_class` text;
ALTER TABLE `pages_blocks_hero` ADD COLUMN `subtitle_is_html` integer DEFAULT 0;
ALTER TABLE `pages_blocks_hero` ADD COLUMN `meta_html` text;

ALTER TABLE `services_blocks_hero` ADD COLUMN `overlay` text DEFAULT 'v5';
ALTER TABLE `services_blocks_hero` ADD COLUMN `title_is_html` integer DEFAULT 0;
ALTER TABLE `services_blocks_hero` ADD COLUMN `hero_title_class` text;
ALTER TABLE `services_blocks_hero` ADD COLUMN `subtitle_is_html` integer DEFAULT 0;
ALTER TABLE `services_blocks_hero` ADD COLUMN `meta_html` text;

ALTER TABLE `home_page_blocks_hero` ADD COLUMN `overlay` text DEFAULT 'v5';
ALTER TABLE `home_page_blocks_hero` ADD COLUMN `title_is_html` integer DEFAULT 0;
ALTER TABLE `home_page_blocks_hero` ADD COLUMN `hero_title_class` text;
ALTER TABLE `home_page_blocks_hero` ADD COLUMN `subtitle_is_html` integer DEFAULT 0;
ALTER TABLE `home_page_blocks_hero` ADD COLUMN `meta_html` text;
