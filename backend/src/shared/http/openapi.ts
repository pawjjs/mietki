import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import { createJsonSchemaTransform } from '@fastify/type-provider-zod';
import type { FastifyInstance } from 'fastify';

/**
 * Removes `pattern` if `format` is present to avoid Zod's regex in docs.
 * This makes the docs more readable.
 */
const zodToJsonConfig = {
    override: ({ jsonSchema }: { jsonSchema: Record<string, unknown> }) => {
        if (jsonSchema.format) delete jsonSchema.pattern;
    },
};

/** Generate the OpenAPI spec. */
export function registerOpenApi(app: FastifyInstance): void {
    app.register(fastifySwagger, {
        openapi: {
            info: {
                title: 'Ciezka Jazda API',
                version: '1.0.0',
                description: 'API for the Ciezka Jazda racing game.',
            },
            tags: [{ name: 'Rooms', description: 'Room management' }],
        },
        transform: createJsonSchemaTransform({ zodToJsonConfig }),
    });
    app.register(fastifySwaggerUi, { routePrefix: '/api-docs' });
}
