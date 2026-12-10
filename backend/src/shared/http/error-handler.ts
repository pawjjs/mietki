import { hasZodFastifySchemaValidationErrors } from '@fastify/type-provider-zod';
import { errorCodes, type FastifyReply, type FastifyRequest } from 'fastify';
import { AppError, type AppErrorKind } from '../domain/errors.js';

export interface ErrorDetail {
    readonly field: string;
    readonly message: string;
}

export interface ErrorResponseBody {
    readonly error: string;
    readonly code: string;
    readonly details?: readonly ErrorDetail[];
}

interface ResolvedError {
    readonly statusCode: number;
    readonly body: ErrorResponseBody;
}

const statusByKind: Record<AppErrorKind, number> = {
    validation: 400,
    unauthorized: 401,
    forbidden: 403,
    not_found: 404,
    conflict: 409,
};

function isClientError(err: unknown): err is Error & { statusCode: number } {
    return (
        err instanceof Error &&
        'statusCode' in err &&
        typeof err.statusCode === 'number' &&
        400 <= err.statusCode &&
        err.statusCode < 500
    );
}

function resolveClientError(err: unknown): ResolvedError | null {
    if (hasZodFastifySchemaValidationErrors(err)) {
        return {
            statusCode: 400,
            body: {
                error: `Invalid request ${err.validationContext ?? 'body'}`,
                code: 'http.validation_error',
                details: err.validation.map((issue) => ({
                    field: issue.instancePath.slice(1).replaceAll('/', '.'), // e.g. /foo/bar -> foo.bar
                    message: issue.message ?? 'Invalid value',
                })),
            },
        };
    }

    if (err instanceof AppError) {
        return {
            statusCode: statusByKind[err.kind],
            body: { error: err.message, code: err.code },
        };
    }

    if (err instanceof errorCodes.FST_ERR_CTP_INVALID_JSON_BODY) {
        return {
            statusCode: 400,
            body: {
                error: 'Malformed JSON in request body',
                code: 'http.invalid_json',
            },
        };
    }

    if (err instanceof errorCodes.FST_ERR_BAD_URL) {
        return {
            statusCode: 400,
            body: { error: 'Malformed URL', code: 'http.bad_request' },
        };
    }

    if (isClientError(err)) {
        return {
            statusCode: err.statusCode,
            body: { error: err.message, code: 'http.client_error' },
        };
    }

    return null;
}

function pathOf(req: FastifyRequest): string {
    return req.url.split('?')[0];
}

export function notFoundHandler(req: FastifyRequest, reply: FastifyReply) {
    const body: ErrorResponseBody = {
        error: `Cannot ${req.method} ${pathOf(req)}`,
        code: 'http.route_not_found',
    };

    return reply.status(404).send(body);
}

export function errorHandler(
    err: unknown,
    _req: FastifyRequest,
    reply: FastifyReply,
) {
    const resolved = resolveClientError(err);

    if (resolved) {
        return reply.status(resolved.statusCode).send(resolved.body);
    }

    console.error(err);
    const body: ErrorResponseBody = {
        error: 'Internal server error',
        code: 'http.internal_error',
    };

    return reply.status(500).send(body);
}
