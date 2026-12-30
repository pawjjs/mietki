import { GetMapUseCase } from './features/maps/application/get-map.use-case.js';
import { DrizzleMapRepository } from './features/maps/infrastructure/drizzle-map.repository.js';
import { CreateRoomUseCase } from './features/rooms/application/create-room.use-case.js';
import { InMemoryRoomRepository } from './features/rooms/infrastructure/in-memory-room.repository.js';
import type { Database } from './shared/infrastructure/db/client.js';
import { SystemClock } from './shared/infrastructure/system-clock.js';
import { UuidGenerator } from './shared/infrastructure/uuid-generator.js';

/** Composition root. */
export function createContainer(db?: Database) {
    const idGenerator = new UuidGenerator();
    const clock = new SystemClock();

    const roomRepository = new InMemoryRoomRepository();
    const createRoom = new CreateRoomUseCase(
        roomRepository,
        idGenerator,
        clock,
    );

    const maps = db
        ? { getMap: new GetMapUseCase(new DrizzleMapRepository(db)) }
        : undefined;

    return { rooms: { createRoom }, maps };
}

export type Container = ReturnType<typeof createContainer>;
