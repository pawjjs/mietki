import type { NextFunction, Request, Response } from 'express';

interface HttpError extends Error {
    statusCode?: number;
}

export function errorHandler(
    err: HttpError,
    _req: Request,
    res: Response,
    next: NextFunction,
): void {
    if (res.headersSent) {
        next(err);
        return;
    }

    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        error: err.message || 'Internal server error',
    });
}
