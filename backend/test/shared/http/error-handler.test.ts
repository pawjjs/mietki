import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { Type } from 'typebox';
import { Value } from 'typebox/value';
import { createApp } from '../../../src/app.js';
import { createContainer } from '../../../src/container.js';
import { ConflictError } from '../../../src/shared/domain/errors.js';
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
        throw new ConflictError('Room already started', 'room.already_started');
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

    it('returns JSON 404 for unmatched routes and unsupported methods', async () => {
        const res = await fetch(`${server.baseUrl}/api/rooms`);

        assert.equal(res.status, 404);
        assert.match(
            res.headers.get('content-type') ?? '',
            /application\/json/,
        );
        assert.deepEqual(await res.json(), {
            error: 'Cannot GET /api/rooms',
            code: 'http.route_not_found',
        });
    });

    it('returns JSON 400 with details for request body validation failures', async () => {
        const res = await fetch(`${server.baseUrl}/api/validation`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ name: '' }),
        });

        assert.equal(res.status, 400);
        const body = (await res.json()) as {
            error: string;
            code: string;
            details: Array<{ field: string; message: string }>;
        };
        assert.equal(body.error, 'Invalid request body');
        assert.equal(body.code, 'http.validation_error');
        assert.equal(body.details.length, 1);
        assert.equal(body.details[0]?.field, 'name');
    });

    it('returns JSON 400 for malformed JSON bodies', async () => {
        const res = await fetch(`${server.baseUrl}/api/validation`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: '{ broken',
        });

        assert.equal(res.status, 400);
        assert.deepEqual(await res.json(), {
            error: "Body is not valid JSON but content-type is set to 'application/json'",
            code: 'http.client_error',
        });
    });

    it('maps domain AppError subclasses to HTTP status and code', async () => {
        const res = await fetch(`${server.baseUrl}/api/conflict`);

        assert.equal(res.status, 409);
        assert.deepEqual(await res.json(), {
            error: 'Room already started',
            code: 'room.already_started',
        });
    });

    it('hides internal details on unexpected 500 errors', async (t) => {
        t.mock.method(console, 'error', () => {});

        const res = await fetch(`${server.baseUrl}/api/boom`);

        assert.equal(res.status, 500);
        assert.deepEqual(await res.json(), {
            error: 'Internal server error',
            code: 'http.internal_error',
        });
    });

    it('treats TypeBox errors outside request validation as internal errors', async (t) => {
        t.mock.method(console, 'error', () => {});

        const res = await fetch(`${server.baseUrl}/api/internal-typebox`);

        assert.equal(res.status, 500);
        assert.deepEqual(await res.json(), {
            error: 'Internal server error',
            code: 'http.internal_error',
        });
    });
});
