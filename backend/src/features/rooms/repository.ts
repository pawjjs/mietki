import { rooms } from './data.js'; // Persistence is in memory for now
import type { Room } from './types.js';

export function saveRoom(room: Room): Room {
    rooms.push(room);
    return room;
}
