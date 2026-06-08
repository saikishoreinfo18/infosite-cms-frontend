import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TYPE "public"."enum_users_role" ADD VALUE IF NOT EXISTS 'blogEditor';
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Postgres enums cannot drop values safely; no-op.
  await db.execute(sql`SELECT 1`)
}
