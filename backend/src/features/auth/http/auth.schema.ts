import type { FastifySchema } from 'fastify';
import { Type } from 'typebox';
import { problemResponse } from '../../../shared/http/problem-details.schema.js';

export const registerSchema = {
    tags: ['Auth'],
    summary: 'Register a new user',
    operationId: 'registerUser',
    body: Type.Object({
        email: Type.String({
            format: 'email',
            maxLength: 255,
            example: 'example@example.com',
        }),
        password: Type.String({ minLength: 8, maxLength: 128 }),
    }),
    response: {
        201: { description: 'User registered succesfully' },
        400: problemResponse('Invalid request body'),
        409: problemResponse('Email already exists'),
    },
} satisfies FastifySchema;
