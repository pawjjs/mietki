import { CreateRoomUseCase } from './features/rooms/application/create-room.use-case.js';
import { InMemoryRoomRepository } from './features/rooms/infrastructure/in-memory-room.repository.js';
import { SystemClock } from './shared/infrastructure/system-clock.js';
import { UuidGenerator } from './shared/infrastructure/uuid-generator.js';

/** Composition root. */
export function createContainer() {
    const idGenerator = new UuidGenerator();
    const clock = new SystemClock();

    const roomRepository = new InMemoryRoomRepository();
    const createRoom = new CreateRoomUseCase(
        roomRepository,
        idGenerator,
        clock,
    );

    return { rooms: { createRoom } };
}

export type Container = ReturnType<typeof createContainer>;
