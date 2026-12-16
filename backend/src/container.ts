import { RegisterUserUseCase } from './features/auth/application/register-user.use-case.js';
import { Argon2PasswordHasher } from './features/auth/infrastructure/argon2-password-hasher.js';
import { DrizzleUserRepository } from './features/auth/infrastructure/drizzle-user.repository.js';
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
    if (db) {
        const userRepository = new DrizzleUserRepository(db);
        const passwordHasher = new Argon2PasswordHasher();
        const registerUser = new RegisterUserUseCase(
            userRepository,
            idGenerator,
            clock,
            passwordHasher,
        );
        return { rooms: { createRoom }, auth: { registerUser } };
    }

    return { rooms: { createRoom } };
}

export type Container = ReturnType<typeof createContainer>;
