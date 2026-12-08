ALTER TABLE "learners" ADD COLUMN "is_test" boolean DEFAULT false NOT NULL;--> statement-breakpoint
UPDATE "learners" SET "is_test" = true WHERE "auth_user_id" IN (SELECT "id" FROM "auth"."users" WHERE "email" ILIKE '%+test%');
