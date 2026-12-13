import type { Clock } from '../../../shared/application/clock.js';
import type { IdGenerator } from '../../../shared/application/id-generator.js';
import { Room } from '../domain/room.js';
import type { RoomRepository } from '../domain/room.repository.js';
import { type RoomDto, toRoomDto } from './room.dto.js';

export interface CreateRoomCommand {
    name: string;
    maxPlayers?: number;
}

export class CreateRoomUseCase {
    constructor(
        private readonly rooms: RoomRepository,
        private readonly ids: IdGenerator,
        private readonly clock: Clock,
    ) {}

    async execute(command: CreateRoomCommand): Promise<RoomDto> {
        const room = Room.create({
            id: this.ids.generate(),
            name: command.name,
            maxPlayers: command.maxPlayers,
            hostId: null, // No authentication yet
            createdAt: this.clock.now(),
        });

        await this.rooms.save(room);

        return toRoomDto(room);
    }
}
