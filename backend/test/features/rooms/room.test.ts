import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
    InvalidMaxPlayersError,
    InvalidRoomNameError,
} from '../../../src/features/rooms/domain/room.errors.js';
import { Room } from '../../../src/features/rooms/domain/room.js';
import { ROOM_RULES } from '../../../src/features/rooms/domain/room.rules.js';

describe('Room.create', () => {
    it('creates a waiting room with a trimmed name and empty players list', () => {
        const room = Room.create({
            id: 'room-1',
            code: 'qBmdFh6r',
            name: '  Evening race  ',
            maxPlayers: 8,
            hostId: null,
            createdAt: new Date('2026-01-01T00:00:00Z'),
        });

        const snapshot = room.toSnapshot();
        assert.equal(snapshot.name, 'Evening race');
        assert.equal(snapshot.status, 'waiting');
        assert.deepEqual(snapshot.players, []);
    });

    it('rejects blank names', () => {
        assert.throws(
            () =>
                Room.create({
                    id: 'room-1',
                    code: 'qBmdFh6r',
                    name: '   ',
                    maxPlayers: 8,
                    hostId: null,
                    createdAt: new Date(),
                }),
            InvalidRoomNameError,
        );
    });

    it('rejects maxPlayers outside allowed range', () => {
        for (const maxPlayers of [1, 17, 4.5]) {
            assert.throws(
                () =>
                    Room.create({
                        id: 'room-1',
                        code: 'qBmdFh6r',
                        name: 'Evening race',
                        maxPlayers,
                        hostId: null,
                        createdAt: new Date(),
                    }),
                InvalidMaxPlayersError,
            );
        }
    });

    it('defaults maxPlayers to defaultMaxPlayers when not provided', () => {
        const room = Room.create({
            id: 'room-1',
            code: 'qBmdFh6r',
            name: 'Evening race',
            hostId: null,
            createdAt: new Date(),
        });
        const snapshot = room.toSnapshot();
        assert.equal(snapshot.maxPlayers, ROOM_RULES.defaultMaxPlayers);
    });
});
