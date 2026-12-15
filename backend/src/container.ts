import { CreateRoomUseCase } from './features/rooms/application/create-room.use-case.js';
import { InMemoryRoomRepository } from './features/rooms/infrastructure/in-memory-room.repository.js';
import { NanoidRoomCodeGenerator } from './features/rooms/infrastructure/nanoid-room-code-generator.js';
import { SystemClock } from './shared/infrastructure/system-clock.js';
import { UuidGenerator } from './shared/infrastructure/uuid-generator.js';

/** Composition root. */
export function createContainer() {
    const idGenerator = new UuidGenerator();
    const clock = new SystemClock();
    const codeGenerator = new NanoidRoomCodeGenerator();
    const roomRepository = new InMemoryRoomRepository();

    const createRoom = new CreateRoomUseCase(
        roomRepository,
        idGenerator,
        codeGenerator,
        clock,
    );

    return { rooms: { createRoom } };
}

export type Container = ReturnType<typeof createContainer>;
