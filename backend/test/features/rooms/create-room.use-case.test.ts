import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CreateRoomUseCase } from '../../../src/features/rooms/application/create-room.use-case.js';
import type { RoomCodeGenerator } from '../../../src/features/rooms/application/room-code-generator.js';
import { InMemoryRoomRepository } from '../../../src/features/rooms/infrastructure/in-memory-room.repository.js';
import { SystemClock } from '../../../src/shared/infrastructure/system-clock.js';
import { UuidGenerator } from '../../../src/shared/infrastructure/uuid-generator.js';

function createRoomUseCase(codeGenerator: RoomCodeGenerator) {
    return new CreateRoomUseCase(
        new InMemoryRoomRepository(),
        new UuidGenerator(),
        codeGenerator,
        new SystemClock(),
    );
}

describe('CreateRoomUseCase', () => {
    it('picks a new code when the generated one is already taken', async () => {
        const codes = ['bbbbbbbb', 'bbbbbbbb', 'cccccccc'];
        let i = 0;
        const createRoom = createRoomUseCase({ generate: () => codes[i++] });

        const first = await createRoom.execute({ name: 'First room' });
        const second = await createRoom.execute({ name: 'Second room' });

        assert.equal(first.code, 'bbbbbbbb');
        assert.equal(second.code, 'cccccccc');
    });

    it('gives up when every generated code is taken', async () => {
        const createRoom = createRoomUseCase({ generate: () => 'bbbbbbbb' });

        await createRoom.execute({ name: 'First room' });

        await assert.rejects(
            createRoom.execute({ name: 'Second room' }),
            /Could not generate a unique room code/,
        );
    });
});
