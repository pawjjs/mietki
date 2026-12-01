import type { RequestHandler } from 'express';
import type { z } from 'zod';

export function validateBody<T extends z.ZodType>(schema: T): RequestHandler {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            res.status(400).json({
                error: 'Invalid request body',
                details: result.error.issues.map((issue) => ({
                    field: issue.path.join('.'),
                    message: issue.message,
                })),
            });
            return;
        }

        req.body = result.data;
        next();
    };
}
