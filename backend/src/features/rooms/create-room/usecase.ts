import { randomUUID } from 'node:crypto';
import { saveRoom } from '../repository.js';
import type { Room } from '../types.js';
import type { CreateRoomInput } from './schema.js';

export function createRoom(input: CreateRoomInput): Room {
    const room: Room = {
        id: randomUUID(),
        hostId: null, // No authentication yet so its temporarily null
        name: input.name,
        maxPlayers: input.maxPlayers,
        mapId: null,
        players: [],
        createdAt: new Date().toISOString(),
        status: 'waiting',
    };

    return saveRoom(room);
}
