export interface Room {
    id: string;
    hostId: string | null;
    name: string;
    maxPlayers: number;
    mapId: string | null;
    players: string[];
    createdAt: string;
    status: 'waiting' | 'started';
}

export interface CreateRoomInput {
    name: string;
    maxPlayers?: number;
}
