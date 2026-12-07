import type { RouteMount } from './app.js';
import { CreateRoomUseCase } from './features/rooms/application/create-room.use-case.js';
import { createRoomsRouter } from './features/rooms/http/routes.js';
import { InMemoryRoomRepository } from './features/rooms/infrastructure/in-memory-room.repository.js';
import { SystemClock } from './shared/infrastructure/system-clock.js';
import { UuidGenerator } from './shared/infrastructure/uuid-generator.js';

export interface Container {
    readonly routes: readonly RouteMount[];
}

/** Composition root. */
export function createContainer(): Container {
    const idGenerator = new UuidGenerator();
    const clock = new SystemClock();

    const roomRepository = new InMemoryRoomRepository();
    const createRoom = new CreateRoomUseCase(
        roomRepository,
        idGenerator,
        clock,
    );

    return {
        routes: [
            { path: '/api/rooms', router: createRoomsRouter({ createRoom }) },
        ],
    };
}
