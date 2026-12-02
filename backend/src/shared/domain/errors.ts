export type AppErrorKind =
    | 'validation'
    | 'unauthorized'
    | 'forbidden'
    | 'not_found'
    | 'conflict';

export abstract class AppError extends Error {
    abstract readonly kind: AppErrorKind;

    constructor(
        message: string,
        readonly code: string,
    ) {
        super(message);
        this.name = new.target.name;
    }
}

export class ValidationError extends AppError {
    readonly kind = 'validation';
}

export class UnauthorizedError extends AppError {
    readonly kind = 'unauthorized';
}

export class ForbiddenError extends AppError {
    readonly kind = 'forbidden';
}

export class NotFoundError extends AppError {
    readonly kind = 'not_found';
}

export class ConflictError extends AppError {
    readonly kind = 'conflict';
}
