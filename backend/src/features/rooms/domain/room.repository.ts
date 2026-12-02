import type { Room } from './room.js';

export interface RoomRepository {
    save(room: Room): Promise<void>;
    findById(id: string): Promise<Room | null>;
}
