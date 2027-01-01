import { jsonb, pgTable, uuid } from 'drizzle-orm/pg-core';

export const maps = pgTable('Map', {
    id: uuid('id').primaryKey().defaultRandom(),
    content: jsonb('content').notNull(),
});
