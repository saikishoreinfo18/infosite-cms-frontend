import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "pages_blocks_metrics_bar_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"label" varchar NOT NULL,
  	"description" varchar
  );
  
  CREATE TABLE "pages_blocks_metrics_bar" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_approach_v2_steps_quick_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_approach_v2_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" varchar DEFAULT 'bi-cpu-fill',
  	"short_title" varchar,
  	"title" varchar NOT NULL,
  	"lead" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_approach_v2" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Our Approach',
  	"title" varchar NOT NULL,
  	"lead" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_case_studies_row_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"tag" varchar,
  	"href" varchar,
  	"case_study_id" integer,
  	"legacy_image_url" varchar
  );
  
  CREATE TABLE "pages_blocks_case_studies_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Client Impact',
  	"title" varchar DEFAULT 'Case Studies' NOT NULL,
  	"cta_label" varchar DEFAULT 'View All Case Studies',
  	"cta_href" varchar DEFAULT '/case-studies',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_industry_focus_tabs" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"icon" varchar DEFAULT 'bi-building'
  );
  
  CREATE TABLE "pages_blocks_industry_focus_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_industry_focus" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Industry Focus',
  	"title" varchar DEFAULT 'Tailored Solutions' NOT NULL,
  	"cta_label" varchar DEFAULT 'Explore All Industries',
  	"cta_href" varchar DEFAULT '/industries',
  	"panel_tag" varchar DEFAULT 'Industry blueprint',
  	"panel_title" varchar DEFAULT 'Tailored solutions aligned to business outcomes',
  	"panel_lead" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_knowledge_hub_articles" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"badge" varchar,
  	"href" varchar,
  	"blog_post_id" integer,
  	"legacy_image_url" varchar
  );
  
  CREATE TABLE "pages_blocks_knowledge_hub" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Knowledge Hub',
  	"title" varchar DEFAULT 'Latest blogs and expert perspectives' NOT NULL,
  	"cta_label" varchar DEFAULT 'All Articles',
  	"cta_href" varchar DEFAULT '/blogs',
  	"empty_message" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_capability_portfolio_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"excerpt" varchar,
  	"href" varchar NOT NULL,
  	"image_id" integer,
  	"legacy_image_url" varchar
  );
  
  CREATE TABLE "pages_blocks_capability_portfolio" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'What we do',
  	"title" varchar DEFAULT 'Capability portfolio' NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_metrics_bar_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"label" varchar NOT NULL,
  	"description" varchar
  );
  
  CREATE TABLE "home_page_blocks_metrics_bar" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_approach_v2_steps_quick_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_approach_v2_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" varchar DEFAULT 'bi-cpu-fill',
  	"short_title" varchar,
  	"title" varchar NOT NULL,
  	"lead" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_approach_v2" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Our Approach',
  	"title" varchar NOT NULL,
  	"lead" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_case_studies_row_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"tag" varchar,
  	"href" varchar,
  	"case_study_id" integer,
  	"legacy_image_url" varchar
  );
  
  CREATE TABLE "home_page_blocks_case_studies_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Client Impact',
  	"title" varchar DEFAULT 'Case Studies' NOT NULL,
  	"cta_label" varchar DEFAULT 'View All Case Studies',
  	"cta_href" varchar DEFAULT '/case-studies',
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_industry_focus_tabs" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"icon" varchar DEFAULT 'bi-building'
  );
  
  CREATE TABLE "home_page_blocks_industry_focus_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_industry_focus" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Industry Focus',
  	"title" varchar DEFAULT 'Tailored Solutions' NOT NULL,
  	"cta_label" varchar DEFAULT 'Explore All Industries',
  	"cta_href" varchar DEFAULT '/industries',
  	"panel_tag" varchar DEFAULT 'Industry blueprint',
  	"panel_title" varchar DEFAULT 'Tailored solutions aligned to business outcomes',
  	"panel_lead" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_knowledge_hub_articles" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"badge" varchar,
  	"href" varchar,
  	"blog_post_id" integer,
  	"legacy_image_url" varchar
  );
  
  CREATE TABLE "home_page_blocks_knowledge_hub" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Knowledge Hub',
  	"title" varchar DEFAULT 'Latest blogs and expert perspectives' NOT NULL,
  	"cta_label" varchar DEFAULT 'All Articles',
  	"cta_href" varchar DEFAULT '/blogs',
  	"empty_message" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_capability_portfolio_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"excerpt" varchar,
  	"href" varchar NOT NULL,
  	"image_id" integer,
  	"legacy_image_url" varchar
  );
  
  CREATE TABLE "home_page_blocks_capability_portfolio" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'What we do',
  	"title" varchar DEFAULT 'Capability portfolio' NOT NULL,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_metrics_bar_items" ADD CONSTRAINT "pages_blocks_metrics_bar_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_metrics_bar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_metrics_bar" ADD CONSTRAINT "pages_blocks_metrics_bar_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_approach_v2_steps_quick_links" ADD CONSTRAINT "pages_blocks_approach_v2_steps_quick_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_approach_v2_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_approach_v2_steps" ADD CONSTRAINT "pages_blocks_approach_v2_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_approach_v2"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_approach_v2" ADD CONSTRAINT "pages_blocks_approach_v2_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_case_studies_row_cards" ADD CONSTRAINT "pages_blocks_case_studies_row_cards_case_study_id_case_studies_id_fk" FOREIGN KEY ("case_study_id") REFERENCES "public"."case_studies"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_case_studies_row_cards" ADD CONSTRAINT "pages_blocks_case_studies_row_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_case_studies_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_case_studies_row" ADD CONSTRAINT "pages_blocks_case_studies_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_industry_focus_tabs" ADD CONSTRAINT "pages_blocks_industry_focus_tabs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_industry_focus"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_industry_focus_bullets" ADD CONSTRAINT "pages_blocks_industry_focus_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_industry_focus"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_industry_focus" ADD CONSTRAINT "pages_blocks_industry_focus_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_knowledge_hub_articles" ADD CONSTRAINT "pages_blocks_knowledge_hub_articles_blog_post_id_blog_posts_id_fk" FOREIGN KEY ("blog_post_id") REFERENCES "public"."blog_posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_knowledge_hub_articles" ADD CONSTRAINT "pages_blocks_knowledge_hub_articles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_knowledge_hub"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_knowledge_hub" ADD CONSTRAINT "pages_blocks_knowledge_hub_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_capability_portfolio_cards" ADD CONSTRAINT "pages_blocks_capability_portfolio_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_capability_portfolio_cards" ADD CONSTRAINT "pages_blocks_capability_portfolio_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_capability_portfolio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_capability_portfolio" ADD CONSTRAINT "pages_blocks_capability_portfolio_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_metrics_bar_items" ADD CONSTRAINT "home_page_blocks_metrics_bar_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_metrics_bar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_metrics_bar" ADD CONSTRAINT "home_page_blocks_metrics_bar_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_approach_v2_steps_quick_links" ADD CONSTRAINT "home_page_blocks_approach_v2_steps_quick_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_approach_v2_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_approach_v2_steps" ADD CONSTRAINT "home_page_blocks_approach_v2_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_approach_v2"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_approach_v2" ADD CONSTRAINT "home_page_blocks_approach_v2_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_case_studies_row_cards" ADD CONSTRAINT "home_page_blocks_case_studies_row_cards_case_study_id_case_studies_id_fk" FOREIGN KEY ("case_study_id") REFERENCES "public"."case_studies"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_blocks_case_studies_row_cards" ADD CONSTRAINT "home_page_blocks_case_studies_row_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_case_studies_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_case_studies_row" ADD CONSTRAINT "home_page_blocks_case_studies_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_industry_focus_tabs" ADD CONSTRAINT "home_page_blocks_industry_focus_tabs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_industry_focus"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_industry_focus_bullets" ADD CONSTRAINT "home_page_blocks_industry_focus_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_industry_focus"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_industry_focus" ADD CONSTRAINT "home_page_blocks_industry_focus_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_knowledge_hub_articles" ADD CONSTRAINT "home_page_blocks_knowledge_hub_articles_blog_post_id_blog_posts_id_fk" FOREIGN KEY ("blog_post_id") REFERENCES "public"."blog_posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_blocks_knowledge_hub_articles" ADD CONSTRAINT "home_page_blocks_knowledge_hub_articles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_knowledge_hub"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_knowledge_hub" ADD CONSTRAINT "home_page_blocks_knowledge_hub_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_capability_portfolio_cards" ADD CONSTRAINT "home_page_blocks_capability_portfolio_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_blocks_capability_portfolio_cards" ADD CONSTRAINT "home_page_blocks_capability_portfolio_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_capability_portfolio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_capability_portfolio" ADD CONSTRAINT "home_page_blocks_capability_portfolio_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_metrics_bar_items_order_idx" ON "pages_blocks_metrics_bar_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_metrics_bar_items_parent_id_idx" ON "pages_blocks_metrics_bar_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_metrics_bar_order_idx" ON "pages_blocks_metrics_bar" USING btree ("_order");
  CREATE INDEX "pages_blocks_metrics_bar_parent_id_idx" ON "pages_blocks_metrics_bar" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_metrics_bar_path_idx" ON "pages_blocks_metrics_bar" USING btree ("_path");
  CREATE INDEX "pages_blocks_approach_v2_steps_quick_links_order_idx" ON "pages_blocks_approach_v2_steps_quick_links" USING btree ("_order");
  CREATE INDEX "pages_blocks_approach_v2_steps_quick_links_parent_id_idx" ON "pages_blocks_approach_v2_steps_quick_links" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_approach_v2_steps_order_idx" ON "pages_blocks_approach_v2_steps" USING btree ("_order");
  CREATE INDEX "pages_blocks_approach_v2_steps_parent_id_idx" ON "pages_blocks_approach_v2_steps" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_approach_v2_order_idx" ON "pages_blocks_approach_v2" USING btree ("_order");
  CREATE INDEX "pages_blocks_approach_v2_parent_id_idx" ON "pages_blocks_approach_v2" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_approach_v2_path_idx" ON "pages_blocks_approach_v2" USING btree ("_path");
  CREATE INDEX "pages_blocks_case_studies_row_cards_order_idx" ON "pages_blocks_case_studies_row_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_case_studies_row_cards_parent_id_idx" ON "pages_blocks_case_studies_row_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_case_studies_row_cards_case_study_idx" ON "pages_blocks_case_studies_row_cards" USING btree ("case_study_id");
  CREATE INDEX "pages_blocks_case_studies_row_order_idx" ON "pages_blocks_case_studies_row" USING btree ("_order");
  CREATE INDEX "pages_blocks_case_studies_row_parent_id_idx" ON "pages_blocks_case_studies_row" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_case_studies_row_path_idx" ON "pages_blocks_case_studies_row" USING btree ("_path");
  CREATE INDEX "pages_blocks_industry_focus_tabs_order_idx" ON "pages_blocks_industry_focus_tabs" USING btree ("_order");
  CREATE INDEX "pages_blocks_industry_focus_tabs_parent_id_idx" ON "pages_blocks_industry_focus_tabs" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_industry_focus_bullets_order_idx" ON "pages_blocks_industry_focus_bullets" USING btree ("_order");
  CREATE INDEX "pages_blocks_industry_focus_bullets_parent_id_idx" ON "pages_blocks_industry_focus_bullets" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_industry_focus_order_idx" ON "pages_blocks_industry_focus" USING btree ("_order");
  CREATE INDEX "pages_blocks_industry_focus_parent_id_idx" ON "pages_blocks_industry_focus" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_industry_focus_path_idx" ON "pages_blocks_industry_focus" USING btree ("_path");
  CREATE INDEX "pages_blocks_knowledge_hub_articles_order_idx" ON "pages_blocks_knowledge_hub_articles" USING btree ("_order");
  CREATE INDEX "pages_blocks_knowledge_hub_articles_parent_id_idx" ON "pages_blocks_knowledge_hub_articles" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_knowledge_hub_articles_blog_post_idx" ON "pages_blocks_knowledge_hub_articles" USING btree ("blog_post_id");
  CREATE INDEX "pages_blocks_knowledge_hub_order_idx" ON "pages_blocks_knowledge_hub" USING btree ("_order");
  CREATE INDEX "pages_blocks_knowledge_hub_parent_id_idx" ON "pages_blocks_knowledge_hub" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_knowledge_hub_path_idx" ON "pages_blocks_knowledge_hub" USING btree ("_path");
  CREATE INDEX "pages_blocks_capability_portfolio_cards_order_idx" ON "pages_blocks_capability_portfolio_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_capability_portfolio_cards_parent_id_idx" ON "pages_blocks_capability_portfolio_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_capability_portfolio_cards_image_idx" ON "pages_blocks_capability_portfolio_cards" USING btree ("image_id");
  CREATE INDEX "pages_blocks_capability_portfolio_order_idx" ON "pages_blocks_capability_portfolio" USING btree ("_order");
  CREATE INDEX "pages_blocks_capability_portfolio_parent_id_idx" ON "pages_blocks_capability_portfolio" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_capability_portfolio_path_idx" ON "pages_blocks_capability_portfolio" USING btree ("_path");
  CREATE INDEX "home_page_blocks_metrics_bar_items_order_idx" ON "home_page_blocks_metrics_bar_items" USING btree ("_order");
  CREATE INDEX "home_page_blocks_metrics_bar_items_parent_id_idx" ON "home_page_blocks_metrics_bar_items" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_metrics_bar_order_idx" ON "home_page_blocks_metrics_bar" USING btree ("_order");
  CREATE INDEX "home_page_blocks_metrics_bar_parent_id_idx" ON "home_page_blocks_metrics_bar" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_metrics_bar_path_idx" ON "home_page_blocks_metrics_bar" USING btree ("_path");
  CREATE INDEX "home_page_blocks_approach_v2_steps_quick_links_order_idx" ON "home_page_blocks_approach_v2_steps_quick_links" USING btree ("_order");
  CREATE INDEX "home_page_blocks_approach_v2_steps_quick_links_parent_id_idx" ON "home_page_blocks_approach_v2_steps_quick_links" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_approach_v2_steps_order_idx" ON "home_page_blocks_approach_v2_steps" USING btree ("_order");
  CREATE INDEX "home_page_blocks_approach_v2_steps_parent_id_idx" ON "home_page_blocks_approach_v2_steps" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_approach_v2_order_idx" ON "home_page_blocks_approach_v2" USING btree ("_order");
  CREATE INDEX "home_page_blocks_approach_v2_parent_id_idx" ON "home_page_blocks_approach_v2" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_approach_v2_path_idx" ON "home_page_blocks_approach_v2" USING btree ("_path");
  CREATE INDEX "home_page_blocks_case_studies_row_cards_order_idx" ON "home_page_blocks_case_studies_row_cards" USING btree ("_order");
  CREATE INDEX "home_page_blocks_case_studies_row_cards_parent_id_idx" ON "home_page_blocks_case_studies_row_cards" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_case_studies_row_cards_case_study_idx" ON "home_page_blocks_case_studies_row_cards" USING btree ("case_study_id");
  CREATE INDEX "home_page_blocks_case_studies_row_order_idx" ON "home_page_blocks_case_studies_row" USING btree ("_order");
  CREATE INDEX "home_page_blocks_case_studies_row_parent_id_idx" ON "home_page_blocks_case_studies_row" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_case_studies_row_path_idx" ON "home_page_blocks_case_studies_row" USING btree ("_path");
  CREATE INDEX "home_page_blocks_industry_focus_tabs_order_idx" ON "home_page_blocks_industry_focus_tabs" USING btree ("_order");
  CREATE INDEX "home_page_blocks_industry_focus_tabs_parent_id_idx" ON "home_page_blocks_industry_focus_tabs" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_industry_focus_bullets_order_idx" ON "home_page_blocks_industry_focus_bullets" USING btree ("_order");
  CREATE INDEX "home_page_blocks_industry_focus_bullets_parent_id_idx" ON "home_page_blocks_industry_focus_bullets" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_industry_focus_order_idx" ON "home_page_blocks_industry_focus" USING btree ("_order");
  CREATE INDEX "home_page_blocks_industry_focus_parent_id_idx" ON "home_page_blocks_industry_focus" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_industry_focus_path_idx" ON "home_page_blocks_industry_focus" USING btree ("_path");
  CREATE INDEX "home_page_blocks_knowledge_hub_articles_order_idx" ON "home_page_blocks_knowledge_hub_articles" USING btree ("_order");
  CREATE INDEX "home_page_blocks_knowledge_hub_articles_parent_id_idx" ON "home_page_blocks_knowledge_hub_articles" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_knowledge_hub_articles_blog_post_idx" ON "home_page_blocks_knowledge_hub_articles" USING btree ("blog_post_id");
  CREATE INDEX "home_page_blocks_knowledge_hub_order_idx" ON "home_page_blocks_knowledge_hub" USING btree ("_order");
  CREATE INDEX "home_page_blocks_knowledge_hub_parent_id_idx" ON "home_page_blocks_knowledge_hub" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_knowledge_hub_path_idx" ON "home_page_blocks_knowledge_hub" USING btree ("_path");
  CREATE INDEX "home_page_blocks_capability_portfolio_cards_order_idx" ON "home_page_blocks_capability_portfolio_cards" USING btree ("_order");
  CREATE INDEX "home_page_blocks_capability_portfolio_cards_parent_id_idx" ON "home_page_blocks_capability_portfolio_cards" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_capability_portfolio_cards_image_idx" ON "home_page_blocks_capability_portfolio_cards" USING btree ("image_id");
  CREATE INDEX "home_page_blocks_capability_portfolio_order_idx" ON "home_page_blocks_capability_portfolio" USING btree ("_order");
  CREATE INDEX "home_page_blocks_capability_portfolio_parent_id_idx" ON "home_page_blocks_capability_portfolio" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_capability_portfolio_path_idx" ON "home_page_blocks_capability_portfolio" USING btree ("_path");
  ALTER TABLE "pages" DROP COLUMN "dynamic_sections_capabilities_portfolio_mode";
  DROP TYPE "public"."enum_pages_dynamic_sections_capabilities_portfolio_mode";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_dynamic_sections_capabilities_portfolio_mode" AS ENUM('auto', 'manual');
  DROP TABLE "pages_blocks_metrics_bar_items" CASCADE;
  DROP TABLE "pages_blocks_metrics_bar" CASCADE;
  DROP TABLE "pages_blocks_approach_v2_steps_quick_links" CASCADE;
  DROP TABLE "pages_blocks_approach_v2_steps" CASCADE;
  DROP TABLE "pages_blocks_approach_v2" CASCADE;
  DROP TABLE "pages_blocks_case_studies_row_cards" CASCADE;
  DROP TABLE "pages_blocks_case_studies_row" CASCADE;
  DROP TABLE "pages_blocks_industry_focus_tabs" CASCADE;
  DROP TABLE "pages_blocks_industry_focus_bullets" CASCADE;
  DROP TABLE "pages_blocks_industry_focus" CASCADE;
  DROP TABLE "pages_blocks_knowledge_hub_articles" CASCADE;
  DROP TABLE "pages_blocks_knowledge_hub" CASCADE;
  DROP TABLE "pages_blocks_capability_portfolio_cards" CASCADE;
  DROP TABLE "pages_blocks_capability_portfolio" CASCADE;
  DROP TABLE "home_page_blocks_metrics_bar_items" CASCADE;
  DROP TABLE "home_page_blocks_metrics_bar" CASCADE;
  DROP TABLE "home_page_blocks_approach_v2_steps_quick_links" CASCADE;
  DROP TABLE "home_page_blocks_approach_v2_steps" CASCADE;
  DROP TABLE "home_page_blocks_approach_v2" CASCADE;
  DROP TABLE "home_page_blocks_case_studies_row_cards" CASCADE;
  DROP TABLE "home_page_blocks_case_studies_row" CASCADE;
  DROP TABLE "home_page_blocks_industry_focus_tabs" CASCADE;
  DROP TABLE "home_page_blocks_industry_focus_bullets" CASCADE;
  DROP TABLE "home_page_blocks_industry_focus" CASCADE;
  DROP TABLE "home_page_blocks_knowledge_hub_articles" CASCADE;
  DROP TABLE "home_page_blocks_knowledge_hub" CASCADE;
  DROP TABLE "home_page_blocks_capability_portfolio_cards" CASCADE;
  DROP TABLE "home_page_blocks_capability_portfolio" CASCADE;
  ALTER TABLE "pages" ADD COLUMN "dynamic_sections_capabilities_portfolio_mode" "enum_pages_dynamic_sections_capabilities_portfolio_mode" DEFAULT 'auto';`)
}
