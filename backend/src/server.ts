import { createApp } from './app.js';
import { env } from './config/env.js';
import { createContainer } from './container.js';
import { createDatabase } from './shared/infrastructure/db/client.js';

const database = createDatabase(env.DATABASE_URL);
await database.check();
console.log('Database connected');

const container = createContainer();
const app = createApp(container.routes);

const server = app.listen(env.PORT, (err) => {
    if (err) {
        throw err;
    }
    console.log(`API listening on port ${env.PORT}`);
});

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

async function shutdown() {
    server.close();
    server.closeAllConnections();
    await database.close();
}
