import { InvalidMaxPlayersError, InvalidRoomNameError } from './room.errors.js';
import { ROOM_RULES } from './room.rules.js';

export type RoomStatus = 'waiting' | 'started';

export interface RoomSnapshot {
    readonly id: string;
    readonly code: string;
    readonly hostId: string | null;
    readonly name: string;
    readonly maxPlayers: number;
    readonly mapId: string | null;
    readonly players: readonly string[];
    readonly createdAt: Date;
    readonly status: RoomStatus;
}

export interface CreateRoomParams {
    id: string;
    code: string;
    name: string;
    maxPlayers?: number;
    hostId: string | null;
    createdAt: Date;
}

/** Aggregate root for a room. */
export class Room {
    private constructor(
        private readonly state: {
            id: string;
            code: string;
            hostId: string | null;
            name: string;
            maxPlayers: number;
            mapId: string | null;
            players: string[];
            createdAt: Date;
            status: RoomStatus;
        },
    ) {}

    static create(params: CreateRoomParams): Room {
        const name = params.name.trim();
        if (name.length < 1 || name.length > ROOM_RULES.nameMaxLength) {
            throw new InvalidRoomNameError();
        }

        const maxPlayers = params.maxPlayers ?? ROOM_RULES.defaultMaxPlayers;
        if (
            !Number.isInteger(maxPlayers) ||
            maxPlayers < ROOM_RULES.minPlayers ||
            maxPlayers > ROOM_RULES.maxPlayers
        ) {
            throw new InvalidMaxPlayersError();
        }

        return new Room({
            id: params.id,
            code: params.code,
            hostId: params.hostId,
            name,
            maxPlayers,
            mapId: null,
            players: [],
            createdAt: params.createdAt,
            status: 'waiting',
        });
    }

    static restore(snapshot: RoomSnapshot): Room {
        return new Room({ ...snapshot, players: [...snapshot.players] });
    }

    get id(): string {
        return this.state.id;
    }

    toSnapshot(): RoomSnapshot {
        return { ...this.state, players: [...this.state.players] };
    }
}
