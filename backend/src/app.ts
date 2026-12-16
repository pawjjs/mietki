import { randomUUIDv7 } from 'node:crypto';
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import Fastify, { type FastifyServerOptions } from 'fastify';
import type { Container } from './container.js';
import { authRoutes } from './features/auth/http/auth.route.js';
import { roomRoutes } from './features/rooms/http/room.route.js';
import { errorHandler, notFoundHandler } from './shared/http/error-handler.js';
import { registerOpenApi } from './shared/http/openapi.js';
import { problemDetailsSchema } from './shared/http/problem-details.schema.js';

export function createApp(
    container: Container,
    opts: FastifyServerOptions = {},
) {
    const app = Fastify({
        ...opts,
        genReqId: () => randomUUIDv7(),
        ajv: { customOptions: { allErrors: true } }, // Report every invalid field.
        frameworkErrors: errorHandler, // For errors raised before routing.
    }).withTypeProvider<TypeBoxTypeProvider>();

    app.setErrorHandler(errorHandler);
    app.setNotFoundHandler(notFoundHandler);
    app.addSchema(problemDetailsSchema);

    registerOpenApi(app);

    app.register(roomRoutes, {
        prefix: '/api/rooms',
        useCases: container.rooms,
    });

    if (container.auth) {
        app.register(authRoutes, {
            prefix: '/api/auth',
            useCases: container.auth,
        });
    }

    return app;
}

export type App = ReturnType<typeof createApp>;
