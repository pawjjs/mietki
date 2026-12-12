import { createApp } from './app.js';
import { env } from './config/env.js';
import { createContainer } from './container.js';
import { createDatabase } from './shared/infrastructure/db/client.js';

const database = createDatabase(env.DATABASE_URL);
await database.check();
console.log('Database connected');

const container = createContainer();
const app = createApp(container);
app.addHook('onClose', () => database.close());

const address = await app.listen({ port: env.PORT, host: env.HOST });
console.log(`API listening on ${address}`);

process.once('SIGINT', () => app.close());
process.once('SIGTERM', () => app.close());
