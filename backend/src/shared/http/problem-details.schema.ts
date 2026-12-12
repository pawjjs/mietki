import { type Static, Type } from 'typebox';
import { typedRef } from './typed-ref.js';

/**
 * Body of error response.
 * Follows RFC 9457.
 */
export const problemDetailsSchema = Type.Object(
    {
        type: Type.String({ examples: ['about:blank'] }),
        title: Type.String({ examples: ['Bad Request'] }),
        status: Type.Integer({ examples: [400] }),
        detail: Type.String({ examples: ['Invalid request body'] }),
        instance: Type.String({ examples: ['/api/rooms'] }),
        code: Type.String({ examples: ['validation_error'] }),
        traceId: Type.String({
            examples: ['01a26aed-ec80-7e4a-8164-7c0f39661947'],
        }),
        errors: Type.Optional(
            Type.Array(
                Type.Object({
                    detail: Type.String({ examples: ['must be >= 2'] }),
                    pointer: Type.String({ examples: ['#/maxPlayers'] }),
                }),
            ),
        ),
    },
    { $id: 'ProblemDetails' },
);

export type ProblemDetails = Static<typeof problemDetailsSchema>;

export function problemResponse(description: string) {
    return {
        description,
        content: {
            'application/problem+json': {
                schema: typedRef(problemDetailsSchema),
            },
        },
    };
}
