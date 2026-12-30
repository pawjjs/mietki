CREATE TABLE "Map" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"Content" jsonb NOT NULL
);
