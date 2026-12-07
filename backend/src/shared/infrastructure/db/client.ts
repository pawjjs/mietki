import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

export function createDatabase(url: string) {
    const client = postgres(url);

    return {
        db: drizzle(client),
        check: async () => {
            await client`select 1`;
        },
        close: () => client.end({ timeout: 5 }),
    };
}

export type Database = ReturnType<typeof createDatabase>['db'];
