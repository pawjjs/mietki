export interface ErrorDetail {
    readonly field: string;
    readonly message: string;
}

/** An error that already knows its HTTP response. */
export class HttpError extends Error {
    constructor(
        readonly statusCode: number,
        message: string,
        readonly code = 'http.client_error',
    ) {
        super(message);
        this.name = new.target.name;
    }
}

export type RequestPart = 'body' | 'query' | 'params';

/** A request failed schema validation (thrown by validate-* middleware). */
export class RequestValidationError extends HttpError {
    constructor(
        part: RequestPart,
        readonly details: readonly ErrorDetail[],
    ) {
        super(400, `Invalid request ${part}`, 'http.validation_error');
    }
}
