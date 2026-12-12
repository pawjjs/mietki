import type {
    FastifyError,
    FastifyReply,
    FastifyRequest,
    FastifySchemaValidationError,
} from 'fastify';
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

const statusByKind: Record<AppErrorKind, number> = {
    validation: 400,
    unauthorized: 401,
    forbidden: 403,
    not_found: 404,
    conflict: 409,
};

function fieldPath(issue: FastifySchemaValidationError): string {
    const path =
        issue.keyword === 'required'
            ? `${issue.instancePath}/${issue.params.missingProperty}`
            : issue.instancePath;

    return path.slice(1).replaceAll('/', '.');
}

export function notFoundHandler(req: FastifyRequest, reply: FastifyReply) {
    const [path] = req.url.split('?');

    return reply.status(404).send({
        error: `Cannot ${req.method} ${path}`,
        code: 'http.route_not_found',
    } satisfies ErrorResponseBody);
}

export function errorHandler(
    err: unknown,
    _req: FastifyRequest,
    reply: FastifyReply,
) {
    if (err instanceof AppError) {
        return reply.status(statusByKind[err.kind]).send({
            error: err.message,
            code: err.code,
        } satisfies ErrorResponseBody);
    }

    if (err instanceof Error) {
        const fastifyErr: Partial<FastifyError> = err;

        if (Array.isArray(fastifyErr.validation)) {
            return reply.status(400).send({
                error: `Invalid request ${fastifyErr.validationContext ?? 'body'}`,
                code: 'http.validation_error',
                details: fastifyErr.validation.map((issue) => ({
                    field: fieldPath(issue),
                    message: issue.message ?? 'Invalid value',
                })),
            } satisfies ErrorResponseBody);
        }

        if (
            typeof fastifyErr.statusCode === 'number' &&
            fastifyErr.statusCode >= 400 &&
            fastifyErr.statusCode < 500
        ) {
            return reply.status(fastifyErr.statusCode).send({
                error: err.message,
                code: 'http.client_error',
            } satisfies ErrorResponseBody);
        }
    }

    console.error(err);
    return reply.status(500).send({
        error: 'Internal server error',
        code: 'http.internal_error',
    } satisfies ErrorResponseBody);
}
