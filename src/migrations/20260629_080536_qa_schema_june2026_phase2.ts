import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_dynamic_sections_capabilities_portfolio_mode" AS ENUM('auto', 'manual');
  CREATE TABLE "home_page_unique_ip_accelerators" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"label" varchar NOT NULL,
  	"external_href" varchar,
  	"image_id" integer,
  	"description" varchar
  );
  
  ALTER TABLE "pages" ADD COLUMN "dynamic_sections_approach_use_cms_content" boolean DEFAULT false;
  ALTER TABLE "pages" ADD COLUMN "dynamic_sections_capabilities_portfolio_mode" "enum_pages_dynamic_sections_capabilities_portfolio_mode" DEFAULT 'auto';
  ALTER TABLE "case_studies" ADD COLUMN "pdf_id" integer;
  ALTER TABLE "home_page" ADD COLUMN "unique_ip_title" varchar DEFAULT 'Unique IP & Accelerators';
  ALTER TABLE "home_page" ADD COLUMN "unique_ip_lead" varchar DEFAULT 'Driving business transformation with deeper insights and faster time-to-market.';
  ALTER TABLE "home_page_unique_ip_accelerators" ADD CONSTRAINT "home_page_unique_ip_accelerators_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_unique_ip_accelerators" ADD CONSTRAINT "home_page_unique_ip_accelerators_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "home_page_unique_ip_accelerators_order_idx" ON "home_page_unique_ip_accelerators" USING btree ("_order");
  CREATE INDEX "home_page_unique_ip_accelerators_parent_id_idx" ON "home_page_unique_ip_accelerators" USING btree ("_parent_id");
  CREATE INDEX "home_page_unique_ip_accelerators_image_idx" ON "home_page_unique_ip_accelerators" USING btree ("image_id");
  ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_pdf_id_media_id_fk" FOREIGN KEY ("pdf_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "case_studies_pdf_idx" ON "case_studies" USING btree ("pdf_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page_unique_ip_accelerators" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "home_page_unique_ip_accelerators" CASCADE;
  ALTER TABLE "case_studies" DROP CONSTRAINT "case_studies_pdf_id_media_id_fk";
  
  DROP INDEX "case_studies_pdf_idx";
  ALTER TABLE "pages" DROP COLUMN "dynamic_sections_approach_use_cms_content";
  ALTER TABLE "pages" DROP COLUMN "dynamic_sections_capabilities_portfolio_mode";
  ALTER TABLE "case_studies" DROP COLUMN "pdf_id";
  ALTER TABLE "home_page" DROP COLUMN "unique_ip_title";
  ALTER TABLE "home_page" DROP COLUMN "unique_ip_lead";
  DROP TYPE "public"."enum_pages_dynamic_sections_capabilities_portfolio_mode";`)
}
