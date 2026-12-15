import { RoomCodeTakenError } from '../domain/room.errors.js';
import { Room, type RoomSnapshot } from '../domain/room.js';
import type { RoomRepository } from '../domain/room.repository.js';

export class InMemoryRoomRepository implements RoomRepository {
    private readonly rooms = new Map<string, RoomSnapshot>();

    async save(room: Room): Promise<void> {
        const snapshot = room.toSnapshot();
        for (const other of this.rooms.values()) {
            if (other.id !== snapshot.id && other.code === snapshot.code) {
                throw new RoomCodeTakenError();
            }
        }
        this.rooms.set(room.id, snapshot);
    }

    async findById(id: string): Promise<Room | null> {
        const snapshot = this.rooms.get(id);
        return snapshot ? Room.restore(snapshot) : null;
    }
}
