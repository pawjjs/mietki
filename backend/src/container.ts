import type { RouteMount } from './app.js';
import { CreateRoomUseCase } from './features/rooms/application/create-room.use-case.js';
import { createRoomsRouter } from './features/rooms/http/routes.js';
import { InMemoryRoomRepository } from './features/rooms/infrastructure/in-memory-room.repository.js';

export interface Container {
    readonly routes: readonly RouteMount[];
}

/** Composition root. */
export function createContainer(): Container {
    const roomRepository = new InMemoryRoomRepository();
    const createRoom = new CreateRoomUseCase(roomRepository);

    return {
        routes: [
            { path: '/api/rooms', router: createRoomsRouter({ createRoom }) },
        ],
    };
}
