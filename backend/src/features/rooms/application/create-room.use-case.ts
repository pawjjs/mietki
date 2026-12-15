import type { Clock } from '../../../shared/application/clock.js';
import type { IdGenerator } from '../../../shared/application/id-generator.js';
import { RoomCodeTakenError } from '../domain/room.errors.js';
import { Room } from '../domain/room.js';
import type { RoomRepository } from '../domain/room.repository.js';
import { type RoomDto, toRoomDto } from './room.dto.js';
import type { RoomCodeGenerator } from './room-code-generator.js';

const MAX_CODE_ATTEMPTS = 10;

export interface CreateRoomCommand {
    name: string;
    maxPlayers?: number;
}

export class CreateRoomUseCase {
    constructor(
        private readonly rooms: RoomRepository,
        private readonly ids: IdGenerator,
        private readonly codes: RoomCodeGenerator,
        private readonly clock: Clock,
    ) {}

    async execute(command: CreateRoomCommand): Promise<RoomDto> {
        for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
            const room = Room.create({
                id: this.ids.generate(),
                code: this.codes.generate(),
                name: command.name,
                maxPlayers: command.maxPlayers,
                hostId: null, // No authentication yet
                createdAt: this.clock.now(),
            });

            try {
                await this.rooms.save(room);
                return toRoomDto(room);
            } catch (err) {
                if (!(err instanceof RoomCodeTakenError)) throw err;
            }
        }

        throw new Error(
            `Could not generate a unique room code after ${MAX_CODE_ATTEMPTS} attempts`,
        );
    }
}
