import assert from 'node:assert/strict';
import { after, describe, it } from 'node:test';
import { Type } from 'typebox';
import { createApp } from '../../../src/app.js';
import { createContainer } from '../../../src/container.js';
import { ConflictError } from '../../../src/shared/domain/errors.js';

describe('error handler', () => {
    const app = createApp(createContainer());

    const schema = {
        body: Type.Object({ name: Type.String({ minLength: 1 }) }),
    };

    app.post('/validation', { schema }, async () => 'ok');

    app.get('/conflict', () => {
        throw new ConflictError('Room already started', 'room_already_started');
    });

    app.get('/client-error', () => {
        throw Object.assign(new Error('Client error'), { statusCode: 418 });
    });

    app.get('/boom', () => {
        throw new Error('Database connection failed');
    });

    after(() => app.close());

    it('returns problem details for domain errors', async () => {
        const res = await app.inject({ method: 'GET', url: '/conflict' });

        assert.equal(res.statusCode, 409);
        assert.equal(
            res.headers['content-type'],
            'application/problem+json; charset=utf-8',
        );
        const body = res.json();
        assert.deepEqual(body, {
            type: 'about:blank',
            title: 'Conflict',
            status: 409,
            detail: 'Room already started',
            instance: '/conflict',
            code: 'room_already_started',
            traceId: body.traceId,
        });
    });

    it('returns a different trace id for each request', async () => {
        const first = await app.inject({ method: 'GET', url: '/conflict' });
        const second = await app.inject({ method: 'GET', url: '/conflict' });

        assert.equal(typeof first.json().traceId, 'string');
        assert.notEqual(first.json().traceId, second.json().traceId);
    });

    it('returns 404 for unknown routes', async () => {
        const res = await app.inject({ method: 'GET', url: '/nope?x=1' });

        assert.equal(res.statusCode, 404);
        assert.equal(res.json().code, 'route_not_found');
        assert.equal(res.json().instance, '/nope');
    });

    it('returns a pointer for each invalid field', async () => {
        const res = await app.inject({
            method: 'POST',
            url: '/validation',
            payload: { name: '' },
        });

        assert.equal(res.statusCode, 400);
        assert.equal(res.json().code, 'validation_error');
        assert.deepEqual(res.json().errors, [
            {
                detail: 'must NOT have fewer than 1 characters',
                pointer: '#/name',
            },
        ]);
    });

    it('points at missing fields', async () => {
        const res = await app.inject({
            method: 'POST',
            url: '/validation',
            payload: {},
        });

        assert.equal(res.statusCode, 400);
        assert.deepEqual(res.json().errors, [
            { detail: "must have required property 'name'", pointer: '#/name' },
        ]);
    });

    it('returns invalid_json for malformed JSON', async () => {
        const res = await app.inject({
            method: 'POST',
            url: '/validation',
            headers: { 'content-type': 'application/json' },
            payload: '{ broken',
        });

        assert.equal(res.statusCode, 400);
        assert.equal(res.json().code, 'invalid_json');
    });

    it('returns invalid_json for an empty JSON body', async () => {
        const res = await app.inject({
            method: 'POST',
            url: '/validation',
            headers: { 'content-type': 'application/json' },
            payload: '',
        });

        assert.equal(res.statusCode, 400);
        assert.equal(res.json().code, 'invalid_json');
    });

    it('returns body_too_large over the body limit', async () => {
        const res = await app.inject({
            method: 'POST',
            url: '/validation',
            payload: { name: 'x'.repeat(2 * 1024 * 1024) },
        });

        assert.equal(res.statusCode, 413);
        assert.equal(res.json().code, 'body_too_large');
    });

    it('returns unsupported_media_type for unknown content types', async () => {
        const res = await app.inject({
            method: 'POST',
            url: '/validation',
            headers: { 'content-type': 'text/xml' },
            payload: '<name>x</name>',
        });

        assert.equal(res.statusCode, 415);
        assert.equal(res.json().code, 'unsupported_media_type');
    });

    it('returns client_error for other 4xx errors', async () => {
        const res = await app.inject({ method: 'GET', url: '/client-error' });

        assert.equal(res.statusCode, 418);
        assert.equal(res.json().code, 'client_error');
    });

    it('hides the message of unexpected errors', async () => {
        const res = await app.inject({ method: 'GET', url: '/boom' });

        assert.equal(res.statusCode, 500);
        assert.equal(res.json().code, 'internal_error');
        assert.equal(res.json().detail, 'Internal server error');
    });
});
