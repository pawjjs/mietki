import { Room, type RoomSnapshot } from '../domain/room.js';
import type { RoomRepository } from '../domain/room.repository.js';

/** Temporary storage until Postgres is wired. */
export class InMemoryRoomRepository implements RoomRepository {
    private readonly rooms = new Map<string, RoomSnapshot>();

    async save(room: Room): Promise<void> {
        this.rooms.set(room.id, room.toSnapshot());
    }

    async findById(id: string): Promise<Room | null> {
        const snapshot = this.rooms.get(id);
        return snapshot ? Room.restore(snapshot) : null;
    }
}
