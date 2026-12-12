import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../../../src/app.js';
import { createContainer } from '../../../src/container.js';
import type { RoomDto } from '../../../src/features/rooms/application/room.dto.js';
import type { ProblemDetails } from '../../../src/shared/http/problem-details.schema.js';
import { listen, type TestServer } from '../../helpers/listen.js';

describe('POST /api/rooms', () => {
    let server: TestServer;

    before(async () => {
        server = await listen(createApp(createContainer()));
    });

    after(() => server.close());

    it('creates a waiting room with trimmed name and default maxPlayers', async () => {
        const res = await fetch(`${server.baseUrl}/api/rooms`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ name: '  Night drift  ' }),
        });

        assert.equal(res.status, 201);
        const room = (await res.json()) as RoomDto;
        assert.equal(typeof room.id, 'string');
        assert.equal(room.name, 'Night drift');
        assert.equal(room.maxPlayers, 8);
        assert.equal(room.hostId, null);
        assert.equal(room.mapId, null);
        assert.deepEqual(room.players, []);
        assert.equal(room.status, 'waiting');
        assert.equal(Number.isNaN(Date.parse(room.createdAt)), false);
    });

    it('returns 400 when room payload violates schema rules', async () => {
        const res = await fetch(`${server.baseUrl}/api/rooms`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ name: '', maxPlayers: 99 }),
        });

        assert.equal(res.status, 400);
        assert.match(
            res.headers.get('content-type') ?? '',
            /application\/problem\+json/,
        );
        const body = (await res.json()) as ProblemDetails;
        assert.equal(body.code, 'validation_error');
        assert.deepEqual(
            body.errors?.map((e) => e.pointer),
            ['#/name', '#/maxPlayers'],
        );
    });
});
