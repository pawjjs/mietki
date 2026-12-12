import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { Type } from 'typebox';
import { Value } from 'typebox/value';
import { createApp } from '../../../src/app.js';
import { createContainer } from '../../../src/container.js';
import { ConflictError } from '../../../src/shared/domain/errors.js';
import type { ProblemDetails } from '../../../src/shared/http/problem-details.schema.js';
import { listen, type TestServer } from '../../helpers/listen.js';

describe('HTTP error handling', () => {
    const app = createApp(createContainer());

    app.post(
        '/api/validation',
        {
            schema: {
                body: Type.Object({ name: Type.String({ minLength: 1 }) }),
            },
        },
        (_req, reply) => {
            reply.status(201).send({ ok: true });
        },
    );

    app.get('/api/conflict', () => {
        throw new ConflictError('Room already started', 'room_already_started');
    });

    app.get('/api/teapot', () => {
        throw Object.assign(new Error("I'm a teapot"), { statusCode: 418 });
    });

    app.get('/api/boom', async () => {
        throw new Error('SELECT * FROM secret_table failed');
    });

    app.get('/api/internal-typebox', () => {
        Value.Parse(Type.String(), 42);
    });

    let server: TestServer;

    before(async () => {
        server = await listen(app);
    });

    after(() => server.close());

    it('returns RFC 9457 problem details for unmatched routes and methods', async () => {
        const res = await fetch(`${server.baseUrl}/api/rooms?x=1`);

        assert.equal(res.status, 404);
        assert.match(
            res.headers.get('content-type') ?? '',
            /application\/problem\+json/,
        );
        assert.deepEqual(await res.json(), {
            type: 'about:blank',
            title: 'Not Found',
            status: 404,
            detail: 'Cannot GET /api/rooms',
            instance: '/api/rooms',
            code: 'route_not_found',
        });
    });

    it('returns JSON 400 with details for request body validation failures', async () => {
        const res = await fetch(`${server.baseUrl}/api/validation`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ name: '' }),
        });

        assert.equal(res.status, 400);
        const body = (await res.json()) as ProblemDetails;
        assert.equal(body.detail, 'Invalid request body');
        assert.equal(body.code, 'validation_error');
        assert.equal(body.errors?.length, 1);
        assert.equal(body.errors?.[0]?.pointer, '#/name');
    });

    it('points at the missing field when a required field is absent', async () => {
        const res = await fetch(`${server.baseUrl}/api/validation`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({}),
        });

        assert.equal(res.status, 400);
        const body = (await res.json()) as ProblemDetails;
        assert.deepEqual(
            body.errors?.map((e) => e.pointer),
            ['#/name'],
        );
    });

    it('returns JSON 400 for malformed JSON bodies', async () => {
        const res = await fetch(`${server.baseUrl}/api/validation`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: '{ broken',
        });

        assert.equal(res.status, 400);
        assert.deepEqual(await res.json(), {
            type: 'about:blank',
            title: 'Bad Request',
            status: 400,
            detail: "Body is not valid JSON but content-type is set to 'application/json'",
            instance: '/api/validation',
            code: 'invalid_json',
        });
    });

    it('returns body_too_large when the body exceeds the limit', async () => {
        const res = await fetch(`${server.baseUrl}/api/validation`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ name: 'x'.repeat(2 * 1024 * 1024) }),
        });

        assert.equal(res.status, 413);
        const body = (await res.json()) as ProblemDetails;
        assert.equal(body.code, 'body_too_large');
    });

    it('returns unsupported_media_type for unknown content types', async () => {
        const res = await fetch(`${server.baseUrl}/api/validation`, {
            method: 'POST',
            headers: { 'content-type': 'text/xml' },
            body: '<name>x</name>',
        });

        assert.equal(res.status, 415);
        const body = (await res.json()) as ProblemDetails;
        assert.equal(body.code, 'unsupported_media_type');
    });

    it('falls back to client_error for other 4xx errors', async () => {
        const res = await fetch(`${server.baseUrl}/api/teapot`);

        assert.equal(res.status, 418);
        const body = (await res.json()) as ProblemDetails;
        assert.equal(body.code, 'client_error');
    });

    it('maps domain AppError subclasses to HTTP status and code', async () => {
        const res = await fetch(`${server.baseUrl}/api/conflict`);

        assert.equal(res.status, 409);
        assert.deepEqual(await res.json(), {
            type: 'about:blank',
            title: 'Conflict',
            status: 409,
            detail: 'Room already started',
            instance: '/api/conflict',
            code: 'room_already_started',
        });
    });

    it('hides internal details on unexpected 500 errors', async (t) => {
        t.mock.method(console, 'error', () => {});

        const res = await fetch(`${server.baseUrl}/api/boom`);

        assert.equal(res.status, 500);
        assert.deepEqual(await res.json(), {
            type: 'about:blank',
            title: 'Internal Server Error',
            status: 500,
            detail: 'Internal server error',
            instance: '/api/boom',
            code: 'internal_error',
        });
    });

    it('treats TypeBox errors outside request validation as internal errors', async (t) => {
        t.mock.method(console, 'error', () => {});

        const res = await fetch(`${server.baseUrl}/api/internal-typebox`);

        assert.equal(res.status, 500);
        assert.deepEqual(await res.json(), {
            type: 'about:blank',
            title: 'Internal Server Error',
            status: 500,
            detail: 'Internal server error',
            instance: '/api/internal-typebox',
            code: 'internal_error',
        });
    });
});
