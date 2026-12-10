import {
    serializerCompiler,
    validatorCompiler,
    type ZodTypeProvider,
} from '@fastify/type-provider-zod';
import Fastify from 'fastify';
import type { Container } from './container.js';
import { roomRoutes } from './features/rooms/http/room.route.js';
import { errorHandler, notFoundHandler } from './shared/http/error-handler.js';
import { registerOpenApi } from './shared/http/openapi.js';

/** Builds the Fastify app. */
export function createApp(container: Container) {
    const app = Fastify({
        frameworkErrors: errorHandler, // For errors raised before routing.
    }).withTypeProvider<ZodTypeProvider>();

    app.setValidatorCompiler(validatorCompiler);
    app.setSerializerCompiler(serializerCompiler);
    app.setErrorHandler(errorHandler);
    app.setNotFoundHandler(notFoundHandler);

    registerOpenApi(app);

    app.register(roomRoutes, {
        prefix: '/api/rooms',
        useCases: container.rooms,
    });

    return app;
}

export type App = ReturnType<typeof createApp>;
