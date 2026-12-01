export type RoomStatus = 'waiting' | 'started';

export interface Room {
    id: string;
    hostId: string | null;
    name: string;
    maxPlayers: number;
    mapId: string | null;
    players: string[];
    createdAt: string;
    status: RoomStatus;
}
