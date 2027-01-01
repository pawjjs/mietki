import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import type { FastifyInstance } from 'fastify';

export function registerOpenApi(app: FastifyInstance): void {
    app.register(fastifySwagger, {
        openapi: {
            openapi: '3.1.0',
            info: {
                title: 'Ciezka Jazda API',
                version: '1.0.0',
                description:
                    'API for the Ciezka Jazda racing game.\n\n' +
                    'Errors use [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) problem details.',
            },
            tags: [
                { name: 'Rooms', description: 'Room management' },
                { name: 'Maps', description: 'Map loading' },
            ],
        },
        refResolver: {
            buildLocalReference: (json) => String(json.$id),
        },
    });
    app.register(fastifySwaggerUi, { routePrefix: '/api-docs' });
}
