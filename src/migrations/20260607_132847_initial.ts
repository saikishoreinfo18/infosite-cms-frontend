import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor');
  CREATE TYPE "public"."enum_pages_blocks_hero_ctas_variant" AS ENUM('v5-primary', 'v5-outline', 'primary', 'outline');
  CREATE TYPE "public"."enum_pages_blocks_hero_overlay" AS ENUM('default', 'v5');
  CREATE TYPE "public"."enum_pages_blocks_hero_background_type" AS ENUM('video', 'image');
  CREATE TYPE "public"."enum_pages_page_type" AS ENUM('marketing', 'partner', 'about', 'careers', 'ip');
  CREATE TYPE "public"."enum_pages_dynamic_sections_case_study_filter_by" AS ENUM('none', 'industry', 'outcome', 'title');
  CREATE TYPE "public"."enum_pages_dynamic_sections_industry_filter_by" AS ENUM('none', 'industry', 'outcome', 'title');
  CREATE TYPE "public"."enum_pages_dynamic_sections_knowledge_hub_filter_by" AS ENUM('none', 'category', 'tagSlug', 'title');
  CREATE TYPE "public"."enum_blog_posts_status" AS ENUM('published', 'draft');
  CREATE TYPE "public"."enum_blog_tags_visibility" AS ENUM('public', 'internal');
  CREATE TYPE "public"."enum_home_page_blocks_hero_ctas_variant" AS ENUM('v5-primary', 'v5-outline', 'primary', 'outline');
  CREATE TYPE "public"."enum_home_page_blocks_hero_overlay" AS ENUM('default', 'v5');
  CREATE TYPE "public"."enum_home_page_blocks_hero_background_type" AS ENUM('video', 'image');
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" "enum_users_role" DEFAULT 'editor' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"caption" varchar,
  	"legacy_image_url" varchar,
  	"prefix" varchar DEFAULT 'media',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_thumb_url" varchar,
  	"sizes_thumb_width" numeric,
  	"sizes_thumb_height" numeric,
  	"sizes_thumb_mime_type" varchar,
  	"sizes_thumb_filesize" numeric,
  	"sizes_thumb_filename" varchar
  );
  
  CREATE TABLE "pages_blocks_hero_breadcrumbs" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar
  );
  
  CREATE TABLE "pages_blocks_hero_ctas" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar,
  	"variant" "enum_pages_blocks_hero_ctas_variant" DEFAULT 'v5-primary'
  );
  
  CREATE TABLE "pages_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"overlay" "enum_pages_blocks_hero_overlay" DEFAULT 'v5',
  	"eyebrow" varchar,
  	"title" varchar NOT NULL,
  	"title_is_html" boolean DEFAULT false,
  	"hero_title_class" varchar,
  	"highlight" varchar,
  	"subtitle" varchar,
  	"subtitle_is_html" boolean DEFAULT false,
  	"meta_html" varchar,
  	"background_type" "enum_pages_blocks_hero_background_type" DEFAULT 'video',
  	"background_video_file_id" integer,
  	"background_video" varchar,
  	"background_image_id" integer,
  	"background_image_url" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_trusted_by_marquee_logos" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_trusted_by_marquee" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Trusted by',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_ai_search_strip" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"placeholder" varchar DEFAULT 'Please ask a question or initiate a search',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"content" jsonb NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_cta_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"primary_c_t_a_label" varchar,
  	"primary_c_t_a_href" varchar,
  	"secondary_c_t_a_label" varchar,
  	"secondary_c_t_a_href" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_card_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"image_id" integer,
  	"link_label" varchar,
  	"link_href" varchar
  );
  
  CREATE TABLE "pages_blocks_card_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_testimonial_row_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"quote" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"role" varchar,
  	"company" varchar,
  	"logo_id" integer
  );
  
  CREATE TABLE "pages_blocks_testimonial_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_logo_grid_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"logo_id" integer,
  	"href" varchar
  );
  
  CREATE TABLE "pages_blocks_logo_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_tabbed_services_tabs" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_tabbed_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_html_embed" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"html" varchar NOT NULL,
  	"full_bleed" boolean DEFAULT true,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"page_type" "enum_pages_page_type" DEFAULT 'marketing' NOT NULL,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_canonical_url" varchar,
  	"seo_og_image_id" integer,
  	"seo_no_index" boolean DEFAULT false,
  	"json_ld" varchar,
  	"legacy_source_path" varchar,
  	"main_content" jsonb,
  	"dynamic_sections_client_impact_enabled" boolean DEFAULT true,
  	"dynamic_sections_client_impact_title" varchar DEFAULT 'Client Impact',
  	"dynamic_sections_case_study_filter_by" "enum_pages_dynamic_sections_case_study_filter_by" DEFAULT 'none',
  	"dynamic_sections_case_study_filter_value" varchar,
  	"dynamic_sections_industry_focus_enabled" boolean DEFAULT true,
  	"dynamic_sections_industry_focus_title" varchar DEFAULT 'Industry Focus',
  	"dynamic_sections_industry_focus_subtitle" varchar DEFAULT 'Tailored Solutions',
  	"dynamic_sections_industry_filter_by" "enum_pages_dynamic_sections_industry_filter_by" DEFAULT 'none',
  	"dynamic_sections_industry_filter_value" varchar,
  	"dynamic_sections_knowledge_hub_enabled" boolean DEFAULT true,
  	"dynamic_sections_knowledge_hub_title" varchar DEFAULT 'Latest blogs and expert perspectives',
  	"dynamic_sections_knowledge_hub_filter_by" "enum_pages_dynamic_sections_knowledge_hub_filter_by" DEFAULT 'none',
  	"dynamic_sections_knowledge_hub_filter_value" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "blog_posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"status" "enum_blog_posts_status" DEFAULT 'published',
  	"category" varchar,
  	"excerpt" varchar,
  	"feature_image_id" integer,
  	"hero_image_id" integer,
  	"legacy_image_url" varchar,
  	"published_at" timestamp(3) with time zone,
  	"reading_time" numeric,
  	"author" varchar,
  	"content" jsonb,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"seo_canonical_url" varchar,
  	"seo_feature_image_alt" varchar,
  	"seo_feature_image_caption" varchar,
  	"seo_og_title" varchar,
  	"seo_og_description" varchar,
  	"seo_og_image_id" integer,
  	"seo_twitter_title" varchar,
  	"seo_twitter_description" varchar,
  	"seo_twitter_image_id" integer,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"code_injection_head" varchar,
  	"code_injection_foot" varchar,
  	"legacy_ghost_id" varchar,
  	"legacy_canonical_path" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "blog_posts_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"blog_authors_id" integer,
  	"blog_tags_id" integer
  );
  
  CREATE TABLE "blog_tags" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"description" varchar,
  	"feature_image_id" integer,
  	"visibility" "enum_blog_tags_visibility" DEFAULT 'public',
  	"accent_color" varchar,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"seo_canonical_url" varchar,
  	"seo_og_title" varchar,
  	"seo_og_description" varchar,
  	"seo_og_image_id" integer,
  	"seo_twitter_title" varchar,
  	"seo_twitter_description" varchar,
  	"seo_twitter_image_id" integer,
  	"legacy_ghost_id" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "blog_authors" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"email" varchar,
  	"bio" varchar,
  	"profile_image_id" integer,
  	"cover_image_id" integer,
  	"website" varchar,
  	"twitter" varchar,
  	"facebook" varchar,
  	"location" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"legacy_ghost_id" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "case_studies_results" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"result" varchar NOT NULL
  );
  
  CREATE TABLE "case_studies_aws_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL
  );
  
  CREATE TABLE "case_studies" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"industry" varchar NOT NULL,
  	"outcome" varchar NOT NULL,
  	"client" varchar,
  	"published_at" timestamp(3) with time zone,
  	"excerpt" varchar NOT NULL,
  	"hero_image_id" integer,
  	"legacy_image_url" varchar,
  	"legacy_html_path" varchar,
  	"background" varchar,
  	"challenge" varchar,
  	"strategy" varchar,
  	"solution_overview" varchar,
  	"resiliency" varchar,
  	"json_ld" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "whitepapers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"topic" varchar NOT NULL,
  	"excerpt" varchar NOT NULL,
  	"author" varchar,
  	"published_at" timestamp(3) with time zone,
  	"hero_image_id" integer,
  	"legacy_image_url" varchar,
  	"pdf_id" integer,
  	"content" jsonb,
  	"json_ld" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"media_id" integer,
  	"pages_id" integer,
  	"blog_posts_id" integer,
  	"blog_tags_id" integer,
  	"blog_authors_id" integer,
  	"case_studies_id" integer,
  	"whitepapers_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_hero_breadcrumbs" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar
  );
  
  CREATE TABLE "home_page_blocks_hero_ctas" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar,
  	"variant" "enum_home_page_blocks_hero_ctas_variant" DEFAULT 'v5-primary'
  );
  
  CREATE TABLE "home_page_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"overlay" "enum_home_page_blocks_hero_overlay" DEFAULT 'v5',
  	"eyebrow" varchar,
  	"title" varchar NOT NULL,
  	"title_is_html" boolean DEFAULT false,
  	"hero_title_class" varchar,
  	"highlight" varchar,
  	"subtitle" varchar,
  	"subtitle_is_html" boolean DEFAULT false,
  	"meta_html" varchar,
  	"background_type" "enum_home_page_blocks_hero_background_type" DEFAULT 'video',
  	"background_video_file_id" integer,
  	"background_video" varchar,
  	"background_image_id" integer,
  	"background_image_url" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_trusted_by_marquee_logos" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_trusted_by_marquee" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Trusted by',
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_ai_search_strip" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"placeholder" varchar DEFAULT 'Please ask a question or initiate a search',
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"content" jsonb NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_cta_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"primary_c_t_a_label" varchar,
  	"primary_c_t_a_href" varchar,
  	"secondary_c_t_a_label" varchar,
  	"secondary_c_t_a_href" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_card_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"image_id" integer,
  	"link_label" varchar,
  	"link_href" varchar
  );
  
  CREATE TABLE "home_page_blocks_card_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_testimonial_row_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"quote" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"role" varchar,
  	"company" varchar,
  	"logo_id" integer
  );
  
  CREATE TABLE "home_page_blocks_testimonial_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_logo_grid_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"logo_id" integer,
  	"href" varchar
  );
  
  CREATE TABLE "home_page_blocks_logo_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_tabbed_services_tabs" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_tabbed_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_html_embed" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"html" varchar NOT NULL,
  	"full_bleed" boolean DEFAULT true,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar DEFAULT 'Home',
  	"main_content" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site_name" varchar DEFAULT 'Info Services' NOT NULL,
  	"site_url" varchar,
  	"logo_id" integer,
  	"logo_alt" varchar DEFAULT 'Info Services',
  	"favicon_id" integer,
  	"theme_primary" varchar DEFAULT '#0d6efd',
  	"theme_navbar_background" varchar DEFAULT '#05070d',
  	"theme_navbar_link" varchar DEFAULT '#ffffff',
  	"theme_page_background" varchar DEFAULT '#05070d',
  	"theme_body_text" varchar DEFAULT '#e2e8f0',
  	"ai_search_enabled" boolean DEFAULT false,
  	"custom_css" varchar,
  	"default_s_e_o_title" varchar,
  	"default_s_e_o_description" varchar,
  	"default_s_e_o_og_image_id" integer,
  	"contact_email" varchar,
  	"contact_phone" varchar,
  	"contact_address" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "navigation_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_mega_menu_capability_columns_groups_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_mega_menu_capability_columns_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_mega_menu_capability_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "navigation_mega_menu_accelerators" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"image_path" varchar,
  	"image_id" integer
  );
  
  CREATE TABLE "navigation_mega_menu_partners" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"image_path" varchar,
  	"image_id" integer,
  	"is_svg" boolean
  );
  
  CREATE TABLE "navigation" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"appearance_navbar_background" varchar,
  	"appearance_navbar_link" varchar,
  	"header_c_t_a_label" varchar,
  	"header_c_t_a_href" varchar,
  	"mega_menu_capabilities_title" varchar DEFAULT 'Capabilities',
  	"mega_menu_accelerators_title" varchar DEFAULT 'AI Accelerators',
  	"mega_menu_partners_title" varchar DEFAULT 'Partnered With',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "footer_contact_section_details" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"value" varchar NOT NULL,
  	"icon" varchar
  );
  
  CREATE TABLE "footer_columns_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "footer_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL
  );
  
  CREATE TABLE "footer_social_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"icon" varchar
  );
  
  CREATE TABLE "footer_legal_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "footer" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"contact_section_eyebrow" varchar DEFAULT 'GET IN TOUCH',
  	"contact_section_title" varchar DEFAULT 'Start a Conversation' NOT NULL,
  	"contact_section_highlight" varchar DEFAULT 'Impact.',
  	"contact_section_description" varchar DEFAULT 'Ready to accelerate your digital transformation? Our experts are here to help you navigate the future.',
  	"contact_section_form_enabled" boolean DEFAULT true,
  	"contact_section_form_submit_label" varchar DEFAULT 'Send Message',
  	"brand_description" varchar DEFAULT 'Enabling clients'' transition to a Digital Enterprise by leveraging Cloud, Analytics, Digital, Infrastructure & Security paradigms.',
  	"appearance_background" varchar DEFAULT '#02040a',
  	"appearance_border_top" varchar DEFAULT 'rgba(255,255,255,0.08)',
  	"appearance_heading_color" varchar DEFAULT '#ffffff',
  	"appearance_link_color" varchar DEFAULT '#e2e8f0',
  	"copyright" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_breadcrumbs" ADD CONSTRAINT "pages_blocks_hero_breadcrumbs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_ctas" ADD CONSTRAINT "pages_blocks_hero_ctas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_background_video_file_id_media_id_fk" FOREIGN KEY ("background_video_file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_trusted_by_marquee_logos" ADD CONSTRAINT "pages_blocks_trusted_by_marquee_logos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_trusted_by_marquee"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_trusted_by_marquee" ADD CONSTRAINT "pages_blocks_trusted_by_marquee_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_ai_search_strip" ADD CONSTRAINT "pages_blocks_ai_search_strip_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_rich_text" ADD CONSTRAINT "pages_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cta_section" ADD CONSTRAINT "pages_blocks_cta_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_card_grid_cards" ADD CONSTRAINT "pages_blocks_card_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_card_grid_cards" ADD CONSTRAINT "pages_blocks_card_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_card_grid" ADD CONSTRAINT "pages_blocks_card_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq_items" ADD CONSTRAINT "pages_blocks_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq" ADD CONSTRAINT "pages_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_testimonial_row_items" ADD CONSTRAINT "pages_blocks_testimonial_row_items_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_testimonial_row_items" ADD CONSTRAINT "pages_blocks_testimonial_row_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_testimonial_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_testimonial_row" ADD CONSTRAINT "pages_blocks_testimonial_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_logo_grid_items" ADD CONSTRAINT "pages_blocks_logo_grid_items_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_logo_grid_items" ADD CONSTRAINT "pages_blocks_logo_grid_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_logo_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_logo_grid" ADD CONSTRAINT "pages_blocks_logo_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_tabbed_services_tabs" ADD CONSTRAINT "pages_blocks_tabbed_services_tabs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_tabbed_services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_tabbed_services" ADD CONSTRAINT "pages_blocks_tabbed_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_html_embed" ADD CONSTRAINT "pages_blocks_html_embed_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "blog_posts" ADD CONSTRAINT "blog_posts_feature_image_id_media_id_fk" FOREIGN KEY ("feature_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "blog_posts" ADD CONSTRAINT "blog_posts_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "blog_posts" ADD CONSTRAINT "blog_posts_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "blog_posts" ADD CONSTRAINT "blog_posts_seo_twitter_image_id_media_id_fk" FOREIGN KEY ("seo_twitter_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "blog_posts_rels" ADD CONSTRAINT "blog_posts_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."blog_posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "blog_posts_rels" ADD CONSTRAINT "blog_posts_rels_blog_authors_fk" FOREIGN KEY ("blog_authors_id") REFERENCES "public"."blog_authors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "blog_posts_rels" ADD CONSTRAINT "blog_posts_rels_blog_tags_fk" FOREIGN KEY ("blog_tags_id") REFERENCES "public"."blog_tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "blog_tags" ADD CONSTRAINT "blog_tags_feature_image_id_media_id_fk" FOREIGN KEY ("feature_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "blog_tags" ADD CONSTRAINT "blog_tags_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "blog_tags" ADD CONSTRAINT "blog_tags_seo_twitter_image_id_media_id_fk" FOREIGN KEY ("seo_twitter_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "blog_authors" ADD CONSTRAINT "blog_authors_profile_image_id_media_id_fk" FOREIGN KEY ("profile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "blog_authors" ADD CONSTRAINT "blog_authors_cover_image_id_media_id_fk" FOREIGN KEY ("cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies_results" ADD CONSTRAINT "case_studies_results_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_aws_services" ADD CONSTRAINT "case_studies_aws_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "whitepapers" ADD CONSTRAINT "whitepapers_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "whitepapers" ADD CONSTRAINT "whitepapers_pdf_id_media_id_fk" FOREIGN KEY ("pdf_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_blog_posts_fk" FOREIGN KEY ("blog_posts_id") REFERENCES "public"."blog_posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_blog_tags_fk" FOREIGN KEY ("blog_tags_id") REFERENCES "public"."blog_tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_blog_authors_fk" FOREIGN KEY ("blog_authors_id") REFERENCES "public"."blog_authors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_whitepapers_fk" FOREIGN KEY ("whitepapers_id") REFERENCES "public"."whitepapers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_hero_breadcrumbs" ADD CONSTRAINT "home_page_blocks_hero_breadcrumbs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_hero_ctas" ADD CONSTRAINT "home_page_blocks_hero_ctas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_hero" ADD CONSTRAINT "home_page_blocks_hero_background_video_file_id_media_id_fk" FOREIGN KEY ("background_video_file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_blocks_hero" ADD CONSTRAINT "home_page_blocks_hero_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_blocks_hero" ADD CONSTRAINT "home_page_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_trusted_by_marquee_logos" ADD CONSTRAINT "home_page_blocks_trusted_by_marquee_logos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_trusted_by_marquee"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_trusted_by_marquee" ADD CONSTRAINT "home_page_blocks_trusted_by_marquee_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_ai_search_strip" ADD CONSTRAINT "home_page_blocks_ai_search_strip_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_rich_text" ADD CONSTRAINT "home_page_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_cta_section" ADD CONSTRAINT "home_page_blocks_cta_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_card_grid_cards" ADD CONSTRAINT "home_page_blocks_card_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_blocks_card_grid_cards" ADD CONSTRAINT "home_page_blocks_card_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_card_grid" ADD CONSTRAINT "home_page_blocks_card_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_faq_items" ADD CONSTRAINT "home_page_blocks_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_faq" ADD CONSTRAINT "home_page_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_testimonial_row_items" ADD CONSTRAINT "home_page_blocks_testimonial_row_items_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_blocks_testimonial_row_items" ADD CONSTRAINT "home_page_blocks_testimonial_row_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_testimonial_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_testimonial_row" ADD CONSTRAINT "home_page_blocks_testimonial_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_logo_grid_items" ADD CONSTRAINT "home_page_blocks_logo_grid_items_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_blocks_logo_grid_items" ADD CONSTRAINT "home_page_blocks_logo_grid_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_logo_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_logo_grid" ADD CONSTRAINT "home_page_blocks_logo_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_tabbed_services_tabs" ADD CONSTRAINT "home_page_blocks_tabbed_services_tabs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_tabbed_services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_tabbed_services" ADD CONSTRAINT "home_page_blocks_tabbed_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_html_embed" ADD CONSTRAINT "home_page_blocks_html_embed_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_favicon_id_media_id_fk" FOREIGN KEY ("favicon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_default_s_e_o_og_image_id_media_id_fk" FOREIGN KEY ("default_s_e_o_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "navigation_items" ADD CONSTRAINT "navigation_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_mega_menu_capability_columns_groups_links" ADD CONSTRAINT "navigation_mega_menu_capability_columns_groups_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation_mega_menu_capability_columns_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_mega_menu_capability_columns_groups" ADD CONSTRAINT "navigation_mega_menu_capability_columns_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation_mega_menu_capability_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_mega_menu_capability_columns" ADD CONSTRAINT "navigation_mega_menu_capability_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_mega_menu_accelerators" ADD CONSTRAINT "navigation_mega_menu_accelerators_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "navigation_mega_menu_accelerators" ADD CONSTRAINT "navigation_mega_menu_accelerators_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_mega_menu_partners" ADD CONSTRAINT "navigation_mega_menu_partners_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "navigation_mega_menu_partners" ADD CONSTRAINT "navigation_mega_menu_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_contact_section_details" ADD CONSTRAINT "footer_contact_section_details_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columns_links" ADD CONSTRAINT "footer_columns_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columns" ADD CONSTRAINT "footer_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_social_links" ADD CONSTRAINT "footer_social_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_legal_links" ADD CONSTRAINT "footer_legal_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "media_legacy_image_url_idx" ON "media" USING btree ("legacy_image_url");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_thumb_sizes_thumb_filename_idx" ON "media" USING btree ("sizes_thumb_filename");
  CREATE INDEX "pages_blocks_hero_breadcrumbs_order_idx" ON "pages_blocks_hero_breadcrumbs" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_breadcrumbs_parent_id_idx" ON "pages_blocks_hero_breadcrumbs" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_ctas_order_idx" ON "pages_blocks_hero_ctas" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_ctas_parent_id_idx" ON "pages_blocks_hero_ctas" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_order_idx" ON "pages_blocks_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_parent_id_idx" ON "pages_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_path_idx" ON "pages_blocks_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_hero_background_video_file_idx" ON "pages_blocks_hero" USING btree ("background_video_file_id");
  CREATE INDEX "pages_blocks_hero_background_image_idx" ON "pages_blocks_hero" USING btree ("background_image_id");
  CREATE INDEX "pages_blocks_trusted_by_marquee_logos_order_idx" ON "pages_blocks_trusted_by_marquee_logos" USING btree ("_order");
  CREATE INDEX "pages_blocks_trusted_by_marquee_logos_parent_id_idx" ON "pages_blocks_trusted_by_marquee_logos" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_trusted_by_marquee_order_idx" ON "pages_blocks_trusted_by_marquee" USING btree ("_order");
  CREATE INDEX "pages_blocks_trusted_by_marquee_parent_id_idx" ON "pages_blocks_trusted_by_marquee" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_trusted_by_marquee_path_idx" ON "pages_blocks_trusted_by_marquee" USING btree ("_path");
  CREATE INDEX "pages_blocks_ai_search_strip_order_idx" ON "pages_blocks_ai_search_strip" USING btree ("_order");
  CREATE INDEX "pages_blocks_ai_search_strip_parent_id_idx" ON "pages_blocks_ai_search_strip" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_ai_search_strip_path_idx" ON "pages_blocks_ai_search_strip" USING btree ("_path");
  CREATE INDEX "pages_blocks_rich_text_order_idx" ON "pages_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "pages_blocks_rich_text_parent_id_idx" ON "pages_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rich_text_path_idx" ON "pages_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "pages_blocks_cta_section_order_idx" ON "pages_blocks_cta_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_cta_section_parent_id_idx" ON "pages_blocks_cta_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_section_path_idx" ON "pages_blocks_cta_section" USING btree ("_path");
  CREATE INDEX "pages_blocks_card_grid_cards_order_idx" ON "pages_blocks_card_grid_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_card_grid_cards_parent_id_idx" ON "pages_blocks_card_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_card_grid_cards_image_idx" ON "pages_blocks_card_grid_cards" USING btree ("image_id");
  CREATE INDEX "pages_blocks_card_grid_order_idx" ON "pages_blocks_card_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_card_grid_parent_id_idx" ON "pages_blocks_card_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_card_grid_path_idx" ON "pages_blocks_card_grid" USING btree ("_path");
  CREATE INDEX "pages_blocks_faq_items_order_idx" ON "pages_blocks_faq_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_faq_items_parent_id_idx" ON "pages_blocks_faq_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_faq_order_idx" ON "pages_blocks_faq" USING btree ("_order");
  CREATE INDEX "pages_blocks_faq_parent_id_idx" ON "pages_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_faq_path_idx" ON "pages_blocks_faq" USING btree ("_path");
  CREATE INDEX "pages_blocks_testimonial_row_items_order_idx" ON "pages_blocks_testimonial_row_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_testimonial_row_items_parent_id_idx" ON "pages_blocks_testimonial_row_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_testimonial_row_items_logo_idx" ON "pages_blocks_testimonial_row_items" USING btree ("logo_id");
  CREATE INDEX "pages_blocks_testimonial_row_order_idx" ON "pages_blocks_testimonial_row" USING btree ("_order");
  CREATE INDEX "pages_blocks_testimonial_row_parent_id_idx" ON "pages_blocks_testimonial_row" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_testimonial_row_path_idx" ON "pages_blocks_testimonial_row" USING btree ("_path");
  CREATE INDEX "pages_blocks_logo_grid_items_order_idx" ON "pages_blocks_logo_grid_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_logo_grid_items_parent_id_idx" ON "pages_blocks_logo_grid_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_logo_grid_items_logo_idx" ON "pages_blocks_logo_grid_items" USING btree ("logo_id");
  CREATE INDEX "pages_blocks_logo_grid_order_idx" ON "pages_blocks_logo_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_logo_grid_parent_id_idx" ON "pages_blocks_logo_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_logo_grid_path_idx" ON "pages_blocks_logo_grid" USING btree ("_path");
  CREATE INDEX "pages_blocks_tabbed_services_tabs_order_idx" ON "pages_blocks_tabbed_services_tabs" USING btree ("_order");
  CREATE INDEX "pages_blocks_tabbed_services_tabs_parent_id_idx" ON "pages_blocks_tabbed_services_tabs" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_tabbed_services_order_idx" ON "pages_blocks_tabbed_services" USING btree ("_order");
  CREATE INDEX "pages_blocks_tabbed_services_parent_id_idx" ON "pages_blocks_tabbed_services" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_tabbed_services_path_idx" ON "pages_blocks_tabbed_services" USING btree ("_path");
  CREATE INDEX "pages_blocks_html_embed_order_idx" ON "pages_blocks_html_embed" USING btree ("_order");
  CREATE INDEX "pages_blocks_html_embed_parent_id_idx" ON "pages_blocks_html_embed" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_html_embed_path_idx" ON "pages_blocks_html_embed" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_seo_seo_og_image_idx" ON "pages" USING btree ("seo_og_image_id");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE UNIQUE INDEX "blog_posts_slug_idx" ON "blog_posts" USING btree ("slug");
  CREATE INDEX "blog_posts_status_idx" ON "blog_posts" USING btree ("status");
  CREATE INDEX "blog_posts_feature_image_idx" ON "blog_posts" USING btree ("feature_image_id");
  CREATE INDEX "blog_posts_hero_image_idx" ON "blog_posts" USING btree ("hero_image_id");
  CREATE INDEX "blog_posts_published_at_idx" ON "blog_posts" USING btree ("published_at");
  CREATE INDEX "blog_posts_seo_seo_og_image_idx" ON "blog_posts" USING btree ("seo_og_image_id");
  CREATE INDEX "blog_posts_seo_seo_twitter_image_idx" ON "blog_posts" USING btree ("seo_twitter_image_id");
  CREATE UNIQUE INDEX "blog_posts_legacy_ghost_id_idx" ON "blog_posts" USING btree ("legacy_ghost_id");
  CREATE INDEX "blog_posts_updated_at_idx" ON "blog_posts" USING btree ("updated_at");
  CREATE INDEX "blog_posts_created_at_idx" ON "blog_posts" USING btree ("created_at");
  CREATE INDEX "blog_posts_rels_order_idx" ON "blog_posts_rels" USING btree ("order");
  CREATE INDEX "blog_posts_rels_parent_idx" ON "blog_posts_rels" USING btree ("parent_id");
  CREATE INDEX "blog_posts_rels_path_idx" ON "blog_posts_rels" USING btree ("path");
  CREATE INDEX "blog_posts_rels_blog_authors_id_idx" ON "blog_posts_rels" USING btree ("blog_authors_id");
  CREATE INDEX "blog_posts_rels_blog_tags_id_idx" ON "blog_posts_rels" USING btree ("blog_tags_id");
  CREATE UNIQUE INDEX "blog_tags_slug_idx" ON "blog_tags" USING btree ("slug");
  CREATE INDEX "blog_tags_feature_image_idx" ON "blog_tags" USING btree ("feature_image_id");
  CREATE INDEX "blog_tags_seo_seo_og_image_idx" ON "blog_tags" USING btree ("seo_og_image_id");
  CREATE INDEX "blog_tags_seo_seo_twitter_image_idx" ON "blog_tags" USING btree ("seo_twitter_image_id");
  CREATE UNIQUE INDEX "blog_tags_legacy_ghost_id_idx" ON "blog_tags" USING btree ("legacy_ghost_id");
  CREATE INDEX "blog_tags_updated_at_idx" ON "blog_tags" USING btree ("updated_at");
  CREATE INDEX "blog_tags_created_at_idx" ON "blog_tags" USING btree ("created_at");
  CREATE UNIQUE INDEX "blog_authors_slug_idx" ON "blog_authors" USING btree ("slug");
  CREATE INDEX "blog_authors_profile_image_idx" ON "blog_authors" USING btree ("profile_image_id");
  CREATE INDEX "blog_authors_cover_image_idx" ON "blog_authors" USING btree ("cover_image_id");
  CREATE UNIQUE INDEX "blog_authors_legacy_ghost_id_idx" ON "blog_authors" USING btree ("legacy_ghost_id");
  CREATE INDEX "blog_authors_updated_at_idx" ON "blog_authors" USING btree ("updated_at");
  CREATE INDEX "blog_authors_created_at_idx" ON "blog_authors" USING btree ("created_at");
  CREATE INDEX "case_studies_results_order_idx" ON "case_studies_results" USING btree ("_order");
  CREATE INDEX "case_studies_results_parent_id_idx" ON "case_studies_results" USING btree ("_parent_id");
  CREATE INDEX "case_studies_aws_services_order_idx" ON "case_studies_aws_services" USING btree ("_order");
  CREATE INDEX "case_studies_aws_services_parent_id_idx" ON "case_studies_aws_services" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "case_studies_slug_idx" ON "case_studies" USING btree ("slug");
  CREATE INDEX "case_studies_hero_image_idx" ON "case_studies" USING btree ("hero_image_id");
  CREATE INDEX "case_studies_updated_at_idx" ON "case_studies" USING btree ("updated_at");
  CREATE INDEX "case_studies_created_at_idx" ON "case_studies" USING btree ("created_at");
  CREATE UNIQUE INDEX "whitepapers_slug_idx" ON "whitepapers" USING btree ("slug");
  CREATE INDEX "whitepapers_hero_image_idx" ON "whitepapers" USING btree ("hero_image_id");
  CREATE INDEX "whitepapers_pdf_idx" ON "whitepapers" USING btree ("pdf_id");
  CREATE INDEX "whitepapers_updated_at_idx" ON "whitepapers" USING btree ("updated_at");
  CREATE INDEX "whitepapers_created_at_idx" ON "whitepapers" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_blog_posts_id_idx" ON "payload_locked_documents_rels" USING btree ("blog_posts_id");
  CREATE INDEX "payload_locked_documents_rels_blog_tags_id_idx" ON "payload_locked_documents_rels" USING btree ("blog_tags_id");
  CREATE INDEX "payload_locked_documents_rels_blog_authors_id_idx" ON "payload_locked_documents_rels" USING btree ("blog_authors_id");
  CREATE INDEX "payload_locked_documents_rels_case_studies_id_idx" ON "payload_locked_documents_rels" USING btree ("case_studies_id");
  CREATE INDEX "payload_locked_documents_rels_whitepapers_id_idx" ON "payload_locked_documents_rels" USING btree ("whitepapers_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "home_page_blocks_hero_breadcrumbs_order_idx" ON "home_page_blocks_hero_breadcrumbs" USING btree ("_order");
  CREATE INDEX "home_page_blocks_hero_breadcrumbs_parent_id_idx" ON "home_page_blocks_hero_breadcrumbs" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_hero_ctas_order_idx" ON "home_page_blocks_hero_ctas" USING btree ("_order");
  CREATE INDEX "home_page_blocks_hero_ctas_parent_id_idx" ON "home_page_blocks_hero_ctas" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_hero_order_idx" ON "home_page_blocks_hero" USING btree ("_order");
  CREATE INDEX "home_page_blocks_hero_parent_id_idx" ON "home_page_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_hero_path_idx" ON "home_page_blocks_hero" USING btree ("_path");
  CREATE INDEX "home_page_blocks_hero_background_video_file_idx" ON "home_page_blocks_hero" USING btree ("background_video_file_id");
  CREATE INDEX "home_page_blocks_hero_background_image_idx" ON "home_page_blocks_hero" USING btree ("background_image_id");
  CREATE INDEX "home_page_blocks_trusted_by_marquee_logos_order_idx" ON "home_page_blocks_trusted_by_marquee_logos" USING btree ("_order");
  CREATE INDEX "home_page_blocks_trusted_by_marquee_logos_parent_id_idx" ON "home_page_blocks_trusted_by_marquee_logos" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_trusted_by_marquee_order_idx" ON "home_page_blocks_trusted_by_marquee" USING btree ("_order");
  CREATE INDEX "home_page_blocks_trusted_by_marquee_parent_id_idx" ON "home_page_blocks_trusted_by_marquee" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_trusted_by_marquee_path_idx" ON "home_page_blocks_trusted_by_marquee" USING btree ("_path");
  CREATE INDEX "home_page_blocks_ai_search_strip_order_idx" ON "home_page_blocks_ai_search_strip" USING btree ("_order");
  CREATE INDEX "home_page_blocks_ai_search_strip_parent_id_idx" ON "home_page_blocks_ai_search_strip" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_ai_search_strip_path_idx" ON "home_page_blocks_ai_search_strip" USING btree ("_path");
  CREATE INDEX "home_page_blocks_rich_text_order_idx" ON "home_page_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "home_page_blocks_rich_text_parent_id_idx" ON "home_page_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_rich_text_path_idx" ON "home_page_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "home_page_blocks_cta_section_order_idx" ON "home_page_blocks_cta_section" USING btree ("_order");
  CREATE INDEX "home_page_blocks_cta_section_parent_id_idx" ON "home_page_blocks_cta_section" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_cta_section_path_idx" ON "home_page_blocks_cta_section" USING btree ("_path");
  CREATE INDEX "home_page_blocks_card_grid_cards_order_idx" ON "home_page_blocks_card_grid_cards" USING btree ("_order");
  CREATE INDEX "home_page_blocks_card_grid_cards_parent_id_idx" ON "home_page_blocks_card_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_card_grid_cards_image_idx" ON "home_page_blocks_card_grid_cards" USING btree ("image_id");
  CREATE INDEX "home_page_blocks_card_grid_order_idx" ON "home_page_blocks_card_grid" USING btree ("_order");
  CREATE INDEX "home_page_blocks_card_grid_parent_id_idx" ON "home_page_blocks_card_grid" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_card_grid_path_idx" ON "home_page_blocks_card_grid" USING btree ("_path");
  CREATE INDEX "home_page_blocks_faq_items_order_idx" ON "home_page_blocks_faq_items" USING btree ("_order");
  CREATE INDEX "home_page_blocks_faq_items_parent_id_idx" ON "home_page_blocks_faq_items" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_faq_order_idx" ON "home_page_blocks_faq" USING btree ("_order");
  CREATE INDEX "home_page_blocks_faq_parent_id_idx" ON "home_page_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_faq_path_idx" ON "home_page_blocks_faq" USING btree ("_path");
  CREATE INDEX "home_page_blocks_testimonial_row_items_order_idx" ON "home_page_blocks_testimonial_row_items" USING btree ("_order");
  CREATE INDEX "home_page_blocks_testimonial_row_items_parent_id_idx" ON "home_page_blocks_testimonial_row_items" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_testimonial_row_items_logo_idx" ON "home_page_blocks_testimonial_row_items" USING btree ("logo_id");
  CREATE INDEX "home_page_blocks_testimonial_row_order_idx" ON "home_page_blocks_testimonial_row" USING btree ("_order");
  CREATE INDEX "home_page_blocks_testimonial_row_parent_id_idx" ON "home_page_blocks_testimonial_row" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_testimonial_row_path_idx" ON "home_page_blocks_testimonial_row" USING btree ("_path");
  CREATE INDEX "home_page_blocks_logo_grid_items_order_idx" ON "home_page_blocks_logo_grid_items" USING btree ("_order");
  CREATE INDEX "home_page_blocks_logo_grid_items_parent_id_idx" ON "home_page_blocks_logo_grid_items" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_logo_grid_items_logo_idx" ON "home_page_blocks_logo_grid_items" USING btree ("logo_id");
  CREATE INDEX "home_page_blocks_logo_grid_order_idx" ON "home_page_blocks_logo_grid" USING btree ("_order");
  CREATE INDEX "home_page_blocks_logo_grid_parent_id_idx" ON "home_page_blocks_logo_grid" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_logo_grid_path_idx" ON "home_page_blocks_logo_grid" USING btree ("_path");
  CREATE INDEX "home_page_blocks_tabbed_services_tabs_order_idx" ON "home_page_blocks_tabbed_services_tabs" USING btree ("_order");
  CREATE INDEX "home_page_blocks_tabbed_services_tabs_parent_id_idx" ON "home_page_blocks_tabbed_services_tabs" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_tabbed_services_order_idx" ON "home_page_blocks_tabbed_services" USING btree ("_order");
  CREATE INDEX "home_page_blocks_tabbed_services_parent_id_idx" ON "home_page_blocks_tabbed_services" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_tabbed_services_path_idx" ON "home_page_blocks_tabbed_services" USING btree ("_path");
  CREATE INDEX "home_page_blocks_html_embed_order_idx" ON "home_page_blocks_html_embed" USING btree ("_order");
  CREATE INDEX "home_page_blocks_html_embed_parent_id_idx" ON "home_page_blocks_html_embed" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_html_embed_path_idx" ON "home_page_blocks_html_embed" USING btree ("_path");
  CREATE INDEX "site_settings_logo_idx" ON "site_settings" USING btree ("logo_id");
  CREATE INDEX "site_settings_favicon_idx" ON "site_settings" USING btree ("favicon_id");
  CREATE INDEX "site_settings_default_s_e_o_default_s_e_o_og_image_idx" ON "site_settings" USING btree ("default_s_e_o_og_image_id");
  CREATE INDEX "navigation_items_order_idx" ON "navigation_items" USING btree ("_order");
  CREATE INDEX "navigation_items_parent_id_idx" ON "navigation_items" USING btree ("_parent_id");
  CREATE INDEX "navigation_mega_menu_capability_columns_groups_links_order_idx" ON "navigation_mega_menu_capability_columns_groups_links" USING btree ("_order");
  CREATE INDEX "navigation_mega_menu_capability_columns_groups_links_parent_id_idx" ON "navigation_mega_menu_capability_columns_groups_links" USING btree ("_parent_id");
  CREATE INDEX "navigation_mega_menu_capability_columns_groups_order_idx" ON "navigation_mega_menu_capability_columns_groups" USING btree ("_order");
  CREATE INDEX "navigation_mega_menu_capability_columns_groups_parent_id_idx" ON "navigation_mega_menu_capability_columns_groups" USING btree ("_parent_id");
  CREATE INDEX "navigation_mega_menu_capability_columns_order_idx" ON "navigation_mega_menu_capability_columns" USING btree ("_order");
  CREATE INDEX "navigation_mega_menu_capability_columns_parent_id_idx" ON "navigation_mega_menu_capability_columns" USING btree ("_parent_id");
  CREATE INDEX "navigation_mega_menu_accelerators_order_idx" ON "navigation_mega_menu_accelerators" USING btree ("_order");
  CREATE INDEX "navigation_mega_menu_accelerators_parent_id_idx" ON "navigation_mega_menu_accelerators" USING btree ("_parent_id");
  CREATE INDEX "navigation_mega_menu_accelerators_image_idx" ON "navigation_mega_menu_accelerators" USING btree ("image_id");
  CREATE INDEX "navigation_mega_menu_partners_order_idx" ON "navigation_mega_menu_partners" USING btree ("_order");
  CREATE INDEX "navigation_mega_menu_partners_parent_id_idx" ON "navigation_mega_menu_partners" USING btree ("_parent_id");
  CREATE INDEX "navigation_mega_menu_partners_image_idx" ON "navigation_mega_menu_partners" USING btree ("image_id");
  CREATE INDEX "footer_contact_section_details_order_idx" ON "footer_contact_section_details" USING btree ("_order");
  CREATE INDEX "footer_contact_section_details_parent_id_idx" ON "footer_contact_section_details" USING btree ("_parent_id");
  CREATE INDEX "footer_columns_links_order_idx" ON "footer_columns_links" USING btree ("_order");
  CREATE INDEX "footer_columns_links_parent_id_idx" ON "footer_columns_links" USING btree ("_parent_id");
  CREATE INDEX "footer_columns_order_idx" ON "footer_columns" USING btree ("_order");
  CREATE INDEX "footer_columns_parent_id_idx" ON "footer_columns" USING btree ("_parent_id");
  CREATE INDEX "footer_social_links_order_idx" ON "footer_social_links" USING btree ("_order");
  CREATE INDEX "footer_social_links_parent_id_idx" ON "footer_social_links" USING btree ("_parent_id");
  CREATE INDEX "footer_legal_links_order_idx" ON "footer_legal_links" USING btree ("_order");
  CREATE INDEX "footer_legal_links_parent_id_idx" ON "footer_legal_links" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "pages_blocks_hero_breadcrumbs" CASCADE;
  DROP TABLE "pages_blocks_hero_ctas" CASCADE;
  DROP TABLE "pages_blocks_hero" CASCADE;
  DROP TABLE "pages_blocks_trusted_by_marquee_logos" CASCADE;
  DROP TABLE "pages_blocks_trusted_by_marquee" CASCADE;
  DROP TABLE "pages_blocks_ai_search_strip" CASCADE;
  DROP TABLE "pages_blocks_rich_text" CASCADE;
  DROP TABLE "pages_blocks_cta_section" CASCADE;
  DROP TABLE "pages_blocks_card_grid_cards" CASCADE;
  DROP TABLE "pages_blocks_card_grid" CASCADE;
  DROP TABLE "pages_blocks_faq_items" CASCADE;
  DROP TABLE "pages_blocks_faq" CASCADE;
  DROP TABLE "pages_blocks_testimonial_row_items" CASCADE;
  DROP TABLE "pages_blocks_testimonial_row" CASCADE;
  DROP TABLE "pages_blocks_logo_grid_items" CASCADE;
  DROP TABLE "pages_blocks_logo_grid" CASCADE;
  DROP TABLE "pages_blocks_tabbed_services_tabs" CASCADE;
  DROP TABLE "pages_blocks_tabbed_services" CASCADE;
  DROP TABLE "pages_blocks_html_embed" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "blog_posts" CASCADE;
  DROP TABLE "blog_posts_rels" CASCADE;
  DROP TABLE "blog_tags" CASCADE;
  DROP TABLE "blog_authors" CASCADE;
  DROP TABLE "case_studies_results" CASCADE;
  DROP TABLE "case_studies_aws_services" CASCADE;
  DROP TABLE "case_studies" CASCADE;
  DROP TABLE "whitepapers" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "home_page_blocks_hero_breadcrumbs" CASCADE;
  DROP TABLE "home_page_blocks_hero_ctas" CASCADE;
  DROP TABLE "home_page_blocks_hero" CASCADE;
  DROP TABLE "home_page_blocks_trusted_by_marquee_logos" CASCADE;
  DROP TABLE "home_page_blocks_trusted_by_marquee" CASCADE;
  DROP TABLE "home_page_blocks_ai_search_strip" CASCADE;
  DROP TABLE "home_page_blocks_rich_text" CASCADE;
  DROP TABLE "home_page_blocks_cta_section" CASCADE;
  DROP TABLE "home_page_blocks_card_grid_cards" CASCADE;
  DROP TABLE "home_page_blocks_card_grid" CASCADE;
  DROP TABLE "home_page_blocks_faq_items" CASCADE;
  DROP TABLE "home_page_blocks_faq" CASCADE;
  DROP TABLE "home_page_blocks_testimonial_row_items" CASCADE;
  DROP TABLE "home_page_blocks_testimonial_row" CASCADE;
  DROP TABLE "home_page_blocks_logo_grid_items" CASCADE;
  DROP TABLE "home_page_blocks_logo_grid" CASCADE;
  DROP TABLE "home_page_blocks_tabbed_services_tabs" CASCADE;
  DROP TABLE "home_page_blocks_tabbed_services" CASCADE;
  DROP TABLE "home_page_blocks_html_embed" CASCADE;
  DROP TABLE "home_page" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "navigation_items" CASCADE;
  DROP TABLE "navigation_mega_menu_capability_columns_groups_links" CASCADE;
  DROP TABLE "navigation_mega_menu_capability_columns_groups" CASCADE;
  DROP TABLE "navigation_mega_menu_capability_columns" CASCADE;
  DROP TABLE "navigation_mega_menu_accelerators" CASCADE;
  DROP TABLE "navigation_mega_menu_partners" CASCADE;
  DROP TABLE "navigation" CASCADE;
  DROP TABLE "footer_contact_section_details" CASCADE;
  DROP TABLE "footer_columns_links" CASCADE;
  DROP TABLE "footer_columns" CASCADE;
  DROP TABLE "footer_social_links" CASCADE;
  DROP TABLE "footer_legal_links" CASCADE;
  DROP TABLE "footer" CASCADE;
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_pages_blocks_hero_ctas_variant";
  DROP TYPE "public"."enum_pages_blocks_hero_overlay";
  DROP TYPE "public"."enum_pages_blocks_hero_background_type";
  DROP TYPE "public"."enum_pages_page_type";
  DROP TYPE "public"."enum_pages_dynamic_sections_case_study_filter_by";
  DROP TYPE "public"."enum_pages_dynamic_sections_industry_filter_by";
  DROP TYPE "public"."enum_pages_dynamic_sections_knowledge_hub_filter_by";
  DROP TYPE "public"."enum_blog_posts_status";
  DROP TYPE "public"."enum_blog_tags_visibility";
  DROP TYPE "public"."enum_home_page_blocks_hero_ctas_variant";
  DROP TYPE "public"."enum_home_page_blocks_hero_overlay";
  DROP TYPE "public"."enum_home_page_blocks_hero_background_type";`)
}
