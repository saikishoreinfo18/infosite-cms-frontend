import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE "pages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"blog_tags_id" integer
  );
  
  CREATE TABLE "footer_contact_section_hubs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar
  );
  
  ALTER TABLE "pages" ALTER COLUMN "main_content" SET DATA TYPE varchar;
  ALTER TABLE "footer" ALTER COLUMN "contact_section_highlight" SET DEFAULT 'Impact';
  ALTER TABLE "footer" ALTER COLUMN "brand_description" SET DEFAULT 'A Women-Owned Minority Business Enterprise enabling clients'' transition to a Digital Enterprise by leveraging Cloud, Analytics, Digital, Infrastructure & Security paradigms.';
  ALTER TABLE "pages" ADD COLUMN "dynamic_sections_client_impact_cta_label" varchar DEFAULT 'View All Case Studies';
  ALTER TABLE "pages" ADD COLUMN "dynamic_sections_client_impact_cta_href" varchar DEFAULT '/case-studies';
  ALTER TABLE "pages" ADD COLUMN "dynamic_sections_industry_focus_use_cms_content" boolean DEFAULT false;
  ALTER TABLE "pages" ADD COLUMN "dynamic_sections_industry_panel_tag" varchar DEFAULT 'Industry blueprint';
  ALTER TABLE "pages" ADD COLUMN "dynamic_sections_industry_panel_title" varchar DEFAULT 'Tailored solutions aligned to business outcomes';
  ALTER TABLE "pages" ADD COLUMN "dynamic_sections_industry_panel_lead" varchar DEFAULT 'Use the tabs above to view sector-specific focus areas and implementation themes.';
  ALTER TABLE "pages" ADD COLUMN "dynamic_sections_industry_panel_bullets" varchar;
  ALTER TABLE "pages" ADD COLUMN "dynamic_sections_industry_cta_label" varchar DEFAULT 'Explore All Industries';
  ALTER TABLE "pages" ADD COLUMN "dynamic_sections_industry_cta_href" varchar DEFAULT '/industries';
  ALTER TABLE "pages" ADD COLUMN "dynamic_sections_knowledge_hub_cta_label" varchar DEFAULT 'All Articles';
  ALTER TABLE "pages" ADD COLUMN "dynamic_sections_knowledge_hub_cta_href" varchar DEFAULT '/blogs';
  ALTER TABLE "case_studies" ADD COLUMN "content" jsonb;
  ALTER TABLE "site_settings" ADD COLUMN "analytics_enable_gtm" boolean DEFAULT true;
  ALTER TABLE "site_settings" ADD COLUMN "analytics_gtm_container_id" varchar DEFAULT 'GTM-TSFX3QDF';
  ALTER TABLE "site_settings" ADD COLUMN "analytics_enable_ga4" boolean DEFAULT true;
  ALTER TABLE "site_settings" ADD COLUMN "analytics_ga4_measurement_id" varchar DEFAULT 'G-RYJS64RR2K';
  ALTER TABLE "site_settings" ADD COLUMN "analytics_google_site_verification" varchar DEFAULT 'TyqWiNs4DBxh4Ydy3E_VTGqm5UakGJXc0Z0UyK79GA8';
  ALTER TABLE "site_settings" ADD COLUMN "seo_files_sitemap_enabled" boolean DEFAULT true;
  ALTER TABLE "site_settings" ADD COLUMN "seo_files_robots_txt" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "seo_files_llms_txt" varchar;
  ALTER TABLE "footer" ADD COLUMN "contact_section_title_subline" varchar DEFAULT 'that Drive';
  ALTER TABLE "footer" ADD COLUMN "contact_section_highlight_color" varchar DEFAULT '#3B96FF';
  ALTER TABLE "footer" ADD COLUMN "contact_section_hubs_title" varchar DEFAULT 'Global Hubs';
  ALTER TABLE "footer" ADD COLUMN "contact_section_contact_column_address" varchar DEFAULT 'Detroit (HQ) 17177 North Laurel Park Drive, Suite 335, Livonia, MI - 48152';
  ALTER TABLE "footer" ADD COLUMN "brand_locations_title" varchar DEFAULT 'Global Locations';
  ALTER TABLE "footer" ADD COLUMN "brand_locations" varchar DEFAULT 'Detroit (HQ) • New Jersey • Austin • Atlanta • San Jose • Hyderabad • Chennai';
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_blog_tags_fk" FOREIGN KEY ("blog_tags_id") REFERENCES "public"."blog_tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_contact_section_hubs" ADD CONSTRAINT "footer_contact_section_hubs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_rels_order_idx" ON "pages_rels" USING btree ("order");
  CREATE INDEX "pages_rels_parent_idx" ON "pages_rels" USING btree ("parent_id");
  CREATE INDEX "pages_rels_path_idx" ON "pages_rels" USING btree ("path");
  CREATE INDEX "pages_rels_blog_tags_id_idx" ON "pages_rels" USING btree ("blog_tags_id");
  CREATE INDEX "footer_contact_section_hubs_order_idx" ON "footer_contact_section_hubs" USING btree ("_order");
  CREATE INDEX "footer_contact_section_hubs_parent_id_idx" ON "footer_contact_section_hubs" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "footer_contact_section_hubs" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_rels" CASCADE;
  DROP TABLE "footer_contact_section_hubs" CASCADE;
  ALTER TABLE "pages" ALTER COLUMN "main_content" SET DATA TYPE jsonb;
  ALTER TABLE "footer" ALTER COLUMN "contact_section_highlight" SET DEFAULT 'Impact.';
  ALTER TABLE "footer" ALTER COLUMN "brand_description" SET DEFAULT 'Enabling clients'' transition to a Digital Enterprise by leveraging Cloud, Analytics, Digital, Infrastructure & Security paradigms.';
  ALTER TABLE "pages" DROP COLUMN "dynamic_sections_client_impact_cta_label";
  ALTER TABLE "pages" DROP COLUMN "dynamic_sections_client_impact_cta_href";
  ALTER TABLE "pages" DROP COLUMN "dynamic_sections_industry_focus_use_cms_content";
  ALTER TABLE "pages" DROP COLUMN "dynamic_sections_industry_panel_tag";
  ALTER TABLE "pages" DROP COLUMN "dynamic_sections_industry_panel_title";
  ALTER TABLE "pages" DROP COLUMN "dynamic_sections_industry_panel_lead";
  ALTER TABLE "pages" DROP COLUMN "dynamic_sections_industry_panel_bullets";
  ALTER TABLE "pages" DROP COLUMN "dynamic_sections_industry_cta_label";
  ALTER TABLE "pages" DROP COLUMN "dynamic_sections_industry_cta_href";
  ALTER TABLE "pages" DROP COLUMN "dynamic_sections_knowledge_hub_cta_label";
  ALTER TABLE "pages" DROP COLUMN "dynamic_sections_knowledge_hub_cta_href";
  ALTER TABLE "case_studies" DROP COLUMN "content";
  ALTER TABLE "site_settings" DROP COLUMN "analytics_enable_gtm";
  ALTER TABLE "site_settings" DROP COLUMN "analytics_gtm_container_id";
  ALTER TABLE "site_settings" DROP COLUMN "analytics_enable_ga4";
  ALTER TABLE "site_settings" DROP COLUMN "analytics_ga4_measurement_id";
  ALTER TABLE "site_settings" DROP COLUMN "analytics_google_site_verification";
  ALTER TABLE "site_settings" DROP COLUMN "seo_files_sitemap_enabled";
  ALTER TABLE "site_settings" DROP COLUMN "seo_files_robots_txt";
  ALTER TABLE "site_settings" DROP COLUMN "seo_files_llms_txt";
  ALTER TABLE "footer" DROP COLUMN "contact_section_title_subline";
  ALTER TABLE "footer" DROP COLUMN "contact_section_highlight_color";
  ALTER TABLE "footer" DROP COLUMN "contact_section_hubs_title";
  ALTER TABLE "footer" DROP COLUMN "contact_section_contact_column_address";
  ALTER TABLE "footer" DROP COLUMN "brand_locations_title";
  ALTER TABLE "footer" DROP COLUMN "brand_locations";`)
}
