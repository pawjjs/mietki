import type { Room, RoomStatus } from '../domain/room.js';

export interface RoomDto {
    id: string;
    code: string;
    hostId: string | null;
    name: string;
    maxPlayers: number;
    mapId: string | null;
    players: string[];
    createdAt: string;
    status: RoomStatus;
}

export function toRoomDto(room: Room): RoomDto {
    const s = room.toSnapshot();

    return {
        id: s.id,
        code: s.code,
        hostId: s.hostId,
        name: s.name,
        maxPlayers: s.maxPlayers,
        mapId: s.mapId,
        players: [...s.players],
        createdAt: s.createdAt.toISOString(),
        status: s.status,
    };
}
