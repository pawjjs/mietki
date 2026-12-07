import { createApp } from './app.js';
import { env } from './config/env.js';
import { createContainer } from './container.js';

const container = createContainer();
const app = createApp(container.routes);

app.listen(env.PORT, (err) => {
    if (err) {
        throw err;
    }
    console.log(`API listening on port ${env.PORT}`);
});
