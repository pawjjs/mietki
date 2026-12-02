import { readFileSync } from 'node:fs';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';
import roomsRouter from './features/rooms/routes.js';
import { errorHandler, notFoundHandler } from './shared/http/error-handler.js';

const app = express();
const openApiDocument = YAML.parse(
    readFileSync(new URL('../openapi.yaml', import.meta.url), 'utf8'),
);

app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));
app.use('/api/rooms', roomsRouter);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
