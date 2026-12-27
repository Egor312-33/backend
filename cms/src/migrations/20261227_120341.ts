import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "users" ADD COLUMN "reset_password_requested_at" timestamp(3) with time zone;
  CREATE UNIQUE INDEX "photo_streamer_idx" ON "photo_streamers" USING btree ("photo_id","streamer_id");
  CREATE UNIQUE INDEX "photo_squad_idx" ON "photo_squads" USING btree ("photo_id","squad_id");
  CREATE UNIQUE INDEX "photo_epoch_idx" ON "photo_epochs" USING btree ("photo_id","epoch_id");
  CREATE UNIQUE INDEX "album_photo_idx" ON "photo_album_photos" USING btree ("album_id","photo_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "photo_streamer_idx";
  DROP INDEX "photo_squad_idx";
  DROP INDEX "photo_epoch_idx";
  DROP INDEX "album_photo_idx";
  ALTER TABLE "users" DROP COLUMN "reset_password_requested_at";`)
}
