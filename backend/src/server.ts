import { createApp } from './app.js';
import { env } from './config/env.js';
import { createContainer } from './container.js';
import { createDatabase } from './shared/infrastructure/db/client.js';

const app = createApp(createContainer(), {
    logger: { level: env.LOG_LEVEL },
});

const database = createDatabase(env.DATABASE_URL);
await database.check();
app.log.info('Database connected');
app.addHook('onClose', () => database.close());

await app.listen({ port: env.PORT, host: env.HOST });

process.once('SIGINT', () => app.close());
process.once('SIGTERM', () => app.close());
