import type { ErrorRequestHandler, RequestHandler } from 'express';
import { AppError, type AppErrorKind } from '../domain/errors.js';
import {
    type ErrorDetail,
    HttpError,
    RequestValidationError,
} from './http-errors.js';

export interface ErrorResponseBody {
    readonly error: string;
    readonly code: string;
    readonly details?: readonly ErrorDetail[];
}

interface ResolvedError {
    readonly statusCode: number;
    readonly body: ErrorResponseBody;
    readonly isUnexpected: boolean;
}

const statusByKind: Record<AppErrorKind, number> = {
    validation: 400,
    unauthorized: 401,
    forbidden: 403,
    not_found: 404,
    conflict: 409,
};

/** 4xx status set by Express/body-parser errors. */
function getClientErrorStatus(err: Error): number | null {
    const status =
        'status' in err
            ? err.status
            : 'statusCode' in err
              ? err.statusCode
              : undefined;

    return typeof status === 'number' && status >= 400 && status < 500
        ? status
        : null;
}

function isMalformedJsonError(err: unknown): boolean {
    return (
        err instanceof SyntaxError &&
        'type' in err &&
        err.type === 'entity.parse.failed'
    );
}

function resolveError(err: unknown): ResolvedError {
    if (err instanceof RequestValidationError) {
        return {
            statusCode: err.statusCode,
            body: { error: err.message, code: err.code, details: err.details },
            isUnexpected: false,
        };
    }

    if (err instanceof HttpError) {
        return {
            statusCode: err.statusCode,
            body: { error: err.message, code: err.code },
            isUnexpected: err.statusCode >= 500,
        };
    }

    if (err instanceof AppError) {
        return {
            statusCode: statusByKind[err.kind],
            body: { error: err.message, code: err.code },
            isUnexpected: false,
        };
    }

    if (isMalformedJsonError(err)) {
        return {
            statusCode: 400,
            body: {
                error: 'Malformed JSON in request body',
                code: 'http.invalid_json',
            },
            isUnexpected: false,
        };
    }

    if (err instanceof URIError) {
        return {
            statusCode: 400,
            body: { error: 'Malformed URL', code: 'http.bad_request' },
            isUnexpected: false,
        };
    }

    if (err instanceof Error) {
        const clientStatus = getClientErrorStatus(err);
        if (clientStatus !== null) {
            return {
                statusCode: clientStatus,
                body: { error: err.message, code: 'http.client_error' },
                isUnexpected: false,
            };
        }
    }

    return {
        statusCode: 500,
        body: { error: 'Internal server error', code: 'http.internal_error' },
        isUnexpected: true,
    };
}

export const notFoundHandler: RequestHandler = (req, _res, next) => {
    next(
        new HttpError(
            404,
            `Cannot ${req.method} ${req.baseUrl}${req.path}`,
            'http.route_not_found',
        ),
    );
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
    if (res.headersSent) {
        next(err);
        return;
    }

    const { statusCode, body, isUnexpected } = resolveError(err);

    if (isUnexpected) {
        console.error(err);
    }

    res.status(statusCode).json(body);
};
