import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "home_page" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "home_page" ADD COLUMN "seo_canonical_url" varchar;
  ALTER TABLE "home_page" ADD COLUMN "seo_og_image_id" integer;
  ALTER TABLE "home_page" ADD COLUMN "seo_no_index" boolean DEFAULT false;
  ALTER TABLE "home_page" ADD CONSTRAINT "home_page_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "home_page_seo_seo_og_image_idx" ON "home_page" USING btree ("seo_og_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page" DROP CONSTRAINT "home_page_seo_og_image_id_media_id_fk";
  DROP INDEX "home_page_seo_seo_og_image_idx";
  ALTER TABLE "home_page" DROP COLUMN "seo_title";
  ALTER TABLE "home_page" DROP COLUMN "seo_description";
  ALTER TABLE "home_page" DROP COLUMN "seo_canonical_url";
  ALTER TABLE "home_page" DROP COLUMN "seo_og_image_id";
  ALTER TABLE "home_page" DROP COLUMN "seo_no_index";`)
}
