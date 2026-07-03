DO $$ BEGIN CREATE TYPE "public"."enum_home_page_blocks_home_impact_resources_content_source" AS ENUM('auto', 'manual'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "public"."enum_home_page_blocks_home_insights_strip_content_source" AS ENUM('auto', 'manual'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "public"."enum_home_page_blocks_home_unique_ip_accelerators_panel_shell" AS ENUM('soft', 'standard'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "public"."m_icon" AS ENUM('bi-graph-down-arrow', 'bi-graph-up-arrow', 'bi-lightning-fill'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_hero" (
  "_order" integer NOT NULL,
  "_parent_id" integer NOT NULL,
  "_path" text NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "title" varchar NOT NULL DEFAULT 'Engineering Intelligent Products, Solutions & Business Outcomes with',
  "title_accent" varchar DEFAULT 'AI, Cloud & Enterprise Platforms',
  "background_video_id" integer,
  "background_video_url" varchar DEFAULT '/legacy/images/media/Banner1.mp4',
  "trusted_by_eyebrow" varchar DEFAULT 'Trusted by',
  "block_name" varchar
);

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_ai_search" (
  "_order" integer NOT NULL,
  "_parent_id" integer NOT NULL,
  "_path" text NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "heading" varchar DEFAULT 'Have tech questions?
Our AI answer engine can help',
  "placeholder" varchar DEFAULT 'Please ask a question or initiate a search',
  "block_name" varchar
);

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_unique_ip" (
  "_order" integer NOT NULL,
  "_parent_id" integer NOT NULL,
  "_path" text NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "title" varchar DEFAULT 'Unique IP & Accelerators',
  "lead" varchar DEFAULT 'Driving business transformation with deeper insights and faster time-to-market.',
  "block_name" varchar
);

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_join_team" (
  "_order" integer NOT NULL,
  "_parent_id" integer NOT NULL,
  "_path" text NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "eyebrow" varchar DEFAULT 'JOIN OUR TEAM',
  "title" varchar DEFAULT 'Build the',
  "title_highlight" varchar DEFAULT 'Future',
  "body" varchar DEFAULT 'Join a team of innovators, builders, and problem-solvers transforming businesses with AI, Cloud, and cutting-edge technology.',
  "cta_label" varchar DEFAULT 'Get Started',
  "cta_href" varchar DEFAULT '/careers',
  "block_name" varchar
);

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_hero_logos" (
  "_order" integer NOT NULL,
  "_parent_id" varchar NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "image_id" integer,
  "image_url" varchar,
  "alt" varchar NOT NULL
);

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_testimonials" (
  "_order" integer NOT NULL,
  "_parent_id" integer NOT NULL,
  "_path" text NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "eyebrow" varchar DEFAULT 'TESTIMONIALS',
  "title" varchar DEFAULT 'Hear it from our Clients',
  "block_name" varchar
);

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_insights_strip" (
  "_order" integer NOT NULL,
  "_parent_id" integer NOT NULL,
  "_path" text NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "eyebrow" varchar DEFAULT 'INSIGHTS & RESOURCES',
  "title" varchar DEFAULT 'Latest Insights & Resources',
  "lead" varchar DEFAULT 'Explore our expert insights on AI, Cloud, and Digital Transformation',
  "content_source" "enum_home_page_blocks_home_insights_strip_content_source" DEFAULT 'auto',
  "featured_badge" varchar DEFAULT 'Whitepaper',
  "featured_title" varchar,
  "featured_excerpt" varchar,
  "featured_href" varchar,
  "featured_cta_label" varchar DEFAULT 'Download Now',
  "featured_image_id" integer,
  "featured_image_url" varchar,
  "block_name" varchar
);

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_join_team_stats" (
  "_order" integer NOT NULL,
  "_parent_id" varchar NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "icon_id" integer,
  "icon_url" varchar,
  "value" varchar NOT NULL,
  "label" varchar NOT NULL,
  "alt" varchar
);

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_impact_resources" (
  "_order" integer NOT NULL,
  "_parent_id" integer NOT NULL,
  "_path" text NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "eyebrow" varchar DEFAULT 'RESOURCES',
  "title" varchar DEFAULT 'Impact That Matters',
  "content_source" "enum_home_page_blocks_home_impact_resources_content_source" DEFAULT 'auto',
  "featured_card_tag" varchar,
  "featured_card_metric" varchar,
  "featured_card_metric_icon" "m_icon" DEFAULT 'bi-graph-down-arrow',
  "featured_card_title" varchar,
  "featured_card_excerpt" varchar,
  "featured_card_href" varchar,
  "featured_card_image_id" integer,
  "featured_card_image_url" varchar,
  "blog_card_tag" varchar,
  "blog_card_metric" varchar,
  "blog_card_metric_icon" "m_icon" DEFAULT 'bi-graph-down-arrow',
  "blog_card_title" varchar,
  "blog_card_excerpt" varchar,
  "blog_card_href" varchar,
  "blog_card_image_id" integer,
  "blog_card_image_url" varchar,
  "use_case_card_tag" varchar,
  "use_case_card_metric" varchar,
  "use_case_card_metric_icon" "m_icon" DEFAULT 'bi-graph-down-arrow',
  "use_case_card_title" varchar,
  "use_case_card_excerpt" varchar,
  "use_case_card_href" varchar,
  "use_case_card_image_id" integer,
  "use_case_card_image_url" varchar,
  "whitepaper_card_tag" varchar,
  "whitepaper_card_metric" varchar,
  "whitepaper_card_metric_icon" "m_icon" DEFAULT 'bi-graph-down-arrow',
  "whitepaper_card_title" varchar,
  "whitepaper_card_excerpt" varchar,
  "whitepaper_card_href" varchar,
  "whitepaper_card_image_id" integer,
  "whitepaper_card_image_url" varchar,
  "block_name" varchar
);

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_partner_showcase" (
  "_order" integer NOT NULL,
  "_parent_id" integer NOT NULL,
  "_path" text NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "title" varchar DEFAULT 'Partners',
  "lead" varchar DEFAULT 'We collaborate with leading technology providers to deliver secure, scalable solutions tailored to your business needs.',
  "cta_label" varchar DEFAULT 'Explore Partnerships',
  "cta_href" varchar DEFAULT '/technology',
  "block_name" varchar
);

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_testimonials_items" (
  "_order" integer NOT NULL,
  "_parent_id" varchar NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "quote_title" varchar NOT NULL,
  "quote" varchar NOT NULL,
  "author" varchar NOT NULL,
  "avatar_id" integer,
  "avatar_url" varchar
);

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_industries_showcase" (
  "_order" integer NOT NULL,
  "_parent_id" integer NOT NULL,
  "_path" text NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "title" varchar DEFAULT 'Industries',
  "lead" varchar DEFAULT 'Delivering AI-driven solutions across industries to optimize operations, reduce risks, and unlock real-time decision intelligence.',
  "block_name" varchar
);

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_unique_ip_accelerators" (
  "_order" integer NOT NULL,
  "_parent_id" varchar NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "key" varchar NOT NULL,
  "label" varchar NOT NULL,
  "description" varchar,
  "external_href" varchar,
  "main_image_id" integer,
  "main_image_url" varchar,
  "side_image_id" integer,
  "side_image_url" varchar,
  "logo_image_id" integer,
  "logo_image_url" varchar,
  "video_url" varchar,
  "panel_shell" "enum_home_page_blocks_home_unique_ip_accelerators_panel_shell" DEFAULT 'soft',
  "brand_title" varchar,
  "brand_badge" varchar
);

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_partner_showcase_logos" (
  "_order" integer NOT NULL,
  "_parent_id" varchar NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "image_id" integer,
  "image_url" varchar,
  "alt" varchar NOT NULL
);

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_insights_strip_side_cards" (
  "_order" integer NOT NULL,
  "_parent_id" varchar NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "badge" varchar DEFAULT 'Blog',
  "title" varchar,
  "excerpt" varchar,
  "href" varchar,
  "cta_label" varchar DEFAULT 'Keep Reading →'
);

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_industries_showcase_industries" (
  "_order" integer NOT NULL,
  "_parent_id" varchar NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "name" varchar NOT NULL,
  "description" varchar,
  "icon_id" integer,
  "icon_url" varchar
);

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_unique_ip_accelerators_challenges" (
  "_order" integer NOT NULL,
  "_parent_id" varchar NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "point" varchar NOT NULL
);

CREATE TABLE IF NOT EXISTS "home_page_blocks_home_unique_ip_accelerators_capabilities" (
  "_order" integer NOT NULL,
  "_parent_id" varchar NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "point" varchar NOT NULL
);

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_hero" ADD CONSTRAINT "home_page_blocks_home_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_ai_search" ADD CONSTRAINT "home_page_blocks_home_ai_search_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_unique_ip" ADD CONSTRAINT "home_page_blocks_home_unique_ip_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_join_team" ADD CONSTRAINT "home_page_blocks_home_join_team_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_hero_logos" ADD CONSTRAINT "home_page_blocks_home_hero_logos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_home_hero"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_testimonials" ADD CONSTRAINT "home_page_blocks_home_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_insights_strip" ADD CONSTRAINT "home_page_blocks_home_insights_strip_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_join_team_stats" ADD CONSTRAINT "home_page_blocks_home_join_team_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_home_join_team"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_impact_resources" ADD CONSTRAINT "home_page_blocks_home_impact_resources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_partner_showcase" ADD CONSTRAINT "home_page_blocks_home_partner_showcase_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_testimonials_items" ADD CONSTRAINT "home_page_blocks_home_testimonials_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_home_testimonials"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_industries_showcase" ADD CONSTRAINT "home_page_blocks_home_industries_showcase_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_unique_ip_accelerators" ADD CONSTRAINT "home_page_blocks_home_unique_ip_accelerators_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_home_unique_ip"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_partner_showcase_logos" ADD CONSTRAINT "home_page_blocks_home_partner_showcase_logos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_home_partner_showcase"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_insights_strip_side_cards" ADD CONSTRAINT "home_page_blocks_home_insights_strip_side_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_home_insights_strip"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_industries_showcase_industries" ADD CONSTRAINT "home_page_blocks_home_industries_showcase_industries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_home_industries_showcase"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_unique_ip_accelerators_challenges" ADD CONSTRAINT "home_page_blocks_home_unique_ip_accelerators_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_home_unique_ip_accelerators"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN ALTER TABLE "home_page_blocks_home_unique_ip_accelerators_capabilities" ADD CONSTRAINT "home_page_blocks_home_unique_ip_accelerators_capabilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_home_unique_ip_accelerators"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_hero_order_idx" ON "home_page_blocks_home_hero" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_hero_parent_id_idx" ON "home_page_blocks_home_hero" USING btree ("_parent_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_hero_path_idx" ON "home_page_blocks_home_hero" USING btree ("_path");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_hero_background_video_idx" ON "home_page_blocks_home_hero" USING btree ("background_video_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_ai_search_order_idx" ON "home_page_blocks_home_ai_search" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_ai_search_parent_id_idx" ON "home_page_blocks_home_ai_search" USING btree ("_parent_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_ai_search_path_idx" ON "home_page_blocks_home_ai_search" USING btree ("_path");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_unique_ip_order_idx" ON "home_page_blocks_home_unique_ip" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_unique_ip_parent_id_idx" ON "home_page_blocks_home_unique_ip" USING btree ("_parent_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_unique_ip_path_idx" ON "home_page_blocks_home_unique_ip" USING btree ("_path");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_join_team_order_idx" ON "home_page_blocks_home_join_team" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_join_team_parent_id_idx" ON "home_page_blocks_home_join_team" USING btree ("_parent_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_join_team_path_idx" ON "home_page_blocks_home_join_team" USING btree ("_path");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_hero_logos_order_idx" ON "home_page_blocks_home_hero_logos" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_hero_logos_parent_id_idx" ON "home_page_blocks_home_hero_logos" USING btree ("_parent_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_hero_logos_image_idx" ON "home_page_blocks_home_hero_logos" USING btree ("image_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_testimonials_order_idx" ON "home_page_blocks_home_testimonials" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_testimonials_parent_id_idx" ON "home_page_blocks_home_testimonials" USING btree ("_parent_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_testimonials_path_idx" ON "home_page_blocks_home_testimonials" USING btree ("_path");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_insights_strip_order_idx" ON "home_page_blocks_home_insights_strip" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_insights_strip_parent_id_idx" ON "home_page_blocks_home_insights_strip" USING btree ("_parent_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_insights_strip_path_idx" ON "home_page_blocks_home_insights_strip" USING btree ("_path");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_insights_strip_featured_featured_i_idx" ON "home_page_blocks_home_insights_strip" USING btree ("featured_image_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_join_team_stats_order_idx" ON "home_page_blocks_home_join_team_stats" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_join_team_stats_parent_id_idx" ON "home_page_blocks_home_join_team_stats" USING btree ("_parent_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_join_team_stats_icon_idx" ON "home_page_blocks_home_join_team_stats" USING btree ("icon_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_impact_resources_order_idx" ON "home_page_blocks_home_impact_resources" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_impact_resources_parent_id_idx" ON "home_page_blocks_home_impact_resources" USING btree ("_parent_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_impact_resources_path_idx" ON "home_page_blocks_home_impact_resources" USING btree ("_path");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_impact_resources_featured_card_fea_idx" ON "home_page_blocks_home_impact_resources" USING btree ("featured_card_image_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_impact_resources_blog_card_blog_ca_idx" ON "home_page_blocks_home_impact_resources" USING btree ("blog_card_image_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_impact_resources_use_case_card_use_idx" ON "home_page_blocks_home_impact_resources" USING btree ("use_case_card_image_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_impact_resources_whitepaper_card_w_idx" ON "home_page_blocks_home_impact_resources" USING btree ("whitepaper_card_image_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_partner_showcase_order_idx" ON "home_page_blocks_home_partner_showcase" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_partner_showcase_parent_id_idx" ON "home_page_blocks_home_partner_showcase" USING btree ("_parent_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_partner_showcase_path_idx" ON "home_page_blocks_home_partner_showcase" USING btree ("_path");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_testimonials_items_order_idx" ON "home_page_blocks_home_testimonials_items" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_testimonials_items_parent_id_idx" ON "home_page_blocks_home_testimonials_items" USING btree ("_parent_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_testimonials_items_avatar_idx" ON "home_page_blocks_home_testimonials_items" USING btree ("avatar_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_industries_showcase_order_idx" ON "home_page_blocks_home_industries_showcase" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_industries_showcase_parent_id_idx" ON "home_page_blocks_home_industries_showcase" USING btree ("_parent_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_industries_showcase_path_idx" ON "home_page_blocks_home_industries_showcase" USING btree ("_path");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_unique_ip_accelerators_order_idx" ON "home_page_blocks_home_unique_ip_accelerators" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_unique_ip_accelerators_parent_id_idx" ON "home_page_blocks_home_unique_ip_accelerators" USING btree ("_parent_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_unique_ip_accelerators_main_image_idx" ON "home_page_blocks_home_unique_ip_accelerators" USING btree ("main_image_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_unique_ip_accelerators_side_image_idx" ON "home_page_blocks_home_unique_ip_accelerators" USING btree ("side_image_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_unique_ip_accelerators_logo_image_idx" ON "home_page_blocks_home_unique_ip_accelerators" USING btree ("logo_image_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_partner_showcase_logos_order_idx" ON "home_page_blocks_home_partner_showcase_logos" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_partner_showcase_logos_parent_id_idx" ON "home_page_blocks_home_partner_showcase_logos" USING btree ("_parent_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_partner_showcase_logos_image_idx" ON "home_page_blocks_home_partner_showcase_logos" USING btree ("image_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_insights_strip_side_cards_order_idx" ON "home_page_blocks_home_insights_strip_side_cards" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_insights_strip_side_cards_parent_id_idx" ON "home_page_blocks_home_insights_strip_side_cards" USING btree ("_parent_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_industries_showcase_industries_order_idx" ON "home_page_blocks_home_industries_showcase_industries" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_industries_showcase_industries_parent_id_idx" ON "home_page_blocks_home_industries_showcase_industries" USING btree ("_parent_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_industries_showcase_industries_ico_idx" ON "home_page_blocks_home_industries_showcase_industries" USING btree ("icon_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_unique_ip_accelerators_challenges_order_idx" ON "home_page_blocks_home_unique_ip_accelerators_challenges" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_unique_ip_accelerators_challenges_parent_id_idx" ON "home_page_blocks_home_unique_ip_accelerators_challenges" USING btree ("_parent_id");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_unique_ip_accelerators_capabilities_order_idx" ON "home_page_blocks_home_unique_ip_accelerators_capabilities" USING btree ("_order");

CREATE INDEX IF NOT EXISTS "home_page_blocks_home_unique_ip_accelerators_capabilities_parent_id_idx" ON "home_page_blocks_home_unique_ip_accelerators_capabilities" USING btree ("_parent_id");