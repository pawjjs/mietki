import type { Room } from './types';

export async function createRoom(input: {
    name: string;
    maxPlayers?: number;
}): Promise<Room> {
    const response = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
    });
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error);
    }

    return data;
}
