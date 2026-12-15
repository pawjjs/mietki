import assert from 'node:assert/strict';
import { after, describe, it } from 'node:test';
import { createApp } from '../../../src/app.js';
import { createContainer } from '../../../src/container.js';
import type { RoomDto } from '../../../src/features/rooms/application/room.dto.js';
import { ROOM_RULES } from '../../../src/features/rooms/domain/room.rules.js';

describe('POST /api/rooms', () => {
    const app = createApp(createContainer());

    after(() => app.close());

    it('creates a waiting room with defaults', async () => {
        const res = await app.inject({
            method: 'POST',
            url: '/api/rooms',
            payload: { name: '  Night drift  ' },
        });

        assert.equal(res.statusCode, 201);
        const room = res.json<RoomDto>();
        assert.equal(typeof room.id, 'string');
        assert.match(
            room.code,
            new RegExp(
                `^[${ROOM_RULES.codeAlphabet}]{${ROOM_RULES.codeLength}}$`,
            ),
        );
        assert.equal(room.name, 'Night drift');
        assert.equal(room.maxPlayers, 8);
        assert.equal(room.hostId, null);
        assert.equal(room.mapId, null);
        assert.deepEqual(room.players, []);
        assert.equal(room.status, 'waiting');
        assert.equal(Number.isNaN(Date.parse(room.createdAt)), false);
    });

    it('returns 400 for invalid fields', async () => {
        const res = await app.inject({
            method: 'POST',
            url: '/api/rooms',
            payload: { name: '', maxPlayers: 99 },
        });

        assert.equal(res.statusCode, 400);
        assert.equal(res.json().code, 'validation_error');
        assert.deepEqual(res.json().errors, [
            {
                detail: 'must NOT have fewer than 1 characters',
                pointer: '#/name',
            },
            { detail: 'must be <= 16', pointer: '#/maxPlayers' },
        ]);
    });

    it('rejects blank names', async () => {
        const res = await app.inject({
            method: 'POST',
            url: '/api/rooms',
            payload: { name: '   ' },
        });

        assert.equal(res.statusCode, 400);
        assert.equal(res.json().code, 'room_invalid_name');
    });
});
