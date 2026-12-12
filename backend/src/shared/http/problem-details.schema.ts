import { type Static, Type } from 'typebox';

/**
 * Body of error response.
 * Follows RFC 9457.
 */
export const problemDetailsSchema = Type.Object({
    type: Type.String({ examples: ['about:blank'] }),
    title: Type.String({ examples: ['Bad Request'] }),
    status: Type.Integer({ examples: [400] }),
    detail: Type.String({ examples: ['Invalid request body'] }),
    instance: Type.String({ examples: ['/api/rooms'] }),
    code: Type.String({ examples: ['validation_error'] }),
    errors: Type.Optional(
        Type.Array(
            Type.Object({
                detail: Type.String({ examples: ['must be >= 2'] }),
                pointer: Type.String({ examples: ['#/maxPlayers'] }),
            }),
        ),
    ),
});

export type ProblemDetails = Static<typeof problemDetailsSchema>;

export function problemResponse(description: string) {
    return {
        description,
        content: {
            'application/problem+json': { schema: problemDetailsSchema },
        },
    };
}
