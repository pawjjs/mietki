import { createApp } from './app.js';
import { createContainer } from './container.js';

const port = process.env.PORT || 3000;
const container = createContainer();
const app = createApp(container.routes);

app.listen(port, (err) => {
    if (err) {
        throw err;
    }
    console.log(`API listening on port ${port}`);
});
