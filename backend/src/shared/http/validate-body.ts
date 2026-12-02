import type { RequestHandler } from 'express';
import type { z } from 'zod';
import { type ErrorDetail, RequestValidationError } from './http-errors.js';

function toErrorDetails(error: z.ZodError): ErrorDetail[] {
    return error.issues.map((issue) => ({
        field: issue.path.map(String).join('.'),
        message: issue.message,
    }));
}

export function validateBody<T extends z.ZodType>(schema: T): RequestHandler {
    return (req, _res, next) => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            next(
                new RequestValidationError(
                    'body',
                    toErrorDetails(result.error),
                ),
            );
            return;
        }

        req.body = result.data;
        next();
    };
}
