import { STATUS_CODES } from 'node:http';
import {
    errorCodes,
    type FastifyError,
    type FastifyReply,
    type FastifyRequest,
    type FastifySchemaValidationError,
} from 'fastify';
import { AppError, type AppErrorKind } from '../domain/errors.js';
import type { ProblemDetails } from './problem-details.schema.js';

type Problem = Pick<ProblemDetails, 'status' | 'detail' | 'code' | 'errors'>;

const statusByKind: Record<AppErrorKind, number> = {
    validation: 400,
    unauthorized: 401,
    forbidden: 403,
    not_found: 404,
    conflict: 409,
};

/**
 * Codes for 4xx errors.
 * @see {@link https://fastify.dev/docs/latest/Reference/Errors/#fastify-error-codes}
 */
function clientErrorCode(err: Error): string {
    if (
        err instanceof errorCodes.FST_ERR_CTP_INVALID_JSON_BODY ||
        err instanceof errorCodes.FST_ERR_CTP_EMPTY_JSON_BODY
    ) {
        return 'invalid_json';
    }

    if (err instanceof errorCodes.FST_ERR_CTP_BODY_TOO_LARGE) {
        return 'body_too_large';
    }

    if (err instanceof errorCodes.FST_ERR_CTP_INVALID_MEDIA_TYPE) {
        return 'unsupported_media_type';
    }

    if (err instanceof errorCodes.FST_ERR_CTP_INVALID_CONTENT_LENGTH) {
        return 'invalid_content_length';
    }

    if (err instanceof errorCodes.FST_ERR_BAD_URL) {
        return 'invalid_url';
    }

    if (err instanceof errorCodes.FST_ERR_MAX_PARAM_LENGTH) {
        return 'param_too_long';
    }

    return 'client_error';
}

/** JSON Pointer to the invalid field, e.g. `#/name`. */
function toJsonPointer(issue: FastifySchemaValidationError): string {
    const path =
        issue.keyword === 'required'
            ? `${issue.instancePath}/${issue.params.missingProperty}`
            : issue.instancePath;

    return `#${path}`;
}

function sendProblem(
    req: FastifyRequest,
    reply: FastifyReply,
    problem: Problem,
) {
    const [path] = req.url.split('?');

    return reply
        .status(problem.status)
        .type('application/problem+json')
        .send({
            type: 'about:blank',
            title: STATUS_CODES[problem.status] ?? 'Error',
            status: problem.status,
            detail: problem.detail,
            instance: path,
            code: problem.code,
            traceId: req.id,
            errors: problem.errors,
        } satisfies ProblemDetails);
}

export function notFoundHandler(req: FastifyRequest, reply: FastifyReply) {
    const [path] = req.url.split('?');

    return sendProblem(req, reply, {
        status: 404,
        detail: `Cannot ${req.method} ${path}`,
        code: 'route_not_found',
    });
}

export function errorHandler(
    err: unknown,
    req: FastifyRequest,
    reply: FastifyReply,
) {
    // domain errors
    if (err instanceof AppError) {
        req.log.info({ err }, 'Client error');
        return sendProblem(req, reply, {
            status: statusByKind[err.kind],
            detail: err.message,
            code: err.code,
        });
    }

    if (err instanceof Error) {
        const fastifyErr: Partial<FastifyError> = err;

        // validation errors
        if (Array.isArray(fastifyErr.validation)) {
            req.log.info({ err }, 'Client error');
            return sendProblem(req, reply, {
                status: 400,
                detail: `Invalid request ${fastifyErr.validationContext ?? 'body'}`,
                code: 'validation_error',
                errors: fastifyErr.validation.map((issue) => ({
                    detail: issue.message ?? 'Invalid value',
                    pointer: toJsonPointer(issue),
                })),
            });
        }

        // 4xx errors
        if (
            typeof fastifyErr.statusCode === 'number' &&
            fastifyErr.statusCode >= 400 &&
            fastifyErr.statusCode < 500
        ) {
            req.log.info({ err }, 'Client error');
            return sendProblem(req, reply, {
                status: fastifyErr.statusCode,
                detail: err.message,
                code: clientErrorCode(err),
            });
        }
    }

    req.log.error({ err }, 'Unhandled error');
    return sendProblem(req, reply, {
        status: 500,
        detail: 'Internal server error',
        code: 'internal_error',
    });
}
