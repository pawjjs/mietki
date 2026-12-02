import { readFileSync } from 'node:fs';
import express, { type Express, type Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';
import { errorHandler, notFoundHandler } from './shared/http/error-handler.js';

export interface RouteMount {
    readonly path: string;
    readonly router: Router;
}

const openApiDocument = YAML.parse(
    readFileSync(new URL('../openapi.yaml', import.meta.url), 'utf8'),
);

/** Builds the Express app from mounted routers. */
export function createApp(routes: readonly RouteMount[]): Express {
    const app = express();

    app.use(express.json());
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

    for (const { path, router } of routes) {
        app.use(path, router);
    }

    app.use(notFoundHandler);
    app.use(errorHandler);

    return app;
}
