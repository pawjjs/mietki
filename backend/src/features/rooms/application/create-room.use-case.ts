import { randomUUID } from 'node:crypto';
import { Room } from '../domain/room.js';
import type { RoomRepository } from '../domain/room.repository.js';
import { type RoomDto, toRoomDto } from './room.dto.js';

export interface CreateRoomCommand {
    name: string;
    maxPlayers: number;
}

export class CreateRoomUseCase {
    constructor(private readonly rooms: RoomRepository) {}

    async execute(command: CreateRoomCommand): Promise<RoomDto> {
        const room = Room.create({
            id: randomUUID(),
            name: command.name,
            maxPlayers: command.maxPlayers,
            hostId: null, // No authentication yet
            createdAt: new Date(),
        });

        await this.rooms.save(room);

        return toRoomDto(room);
    }
}
