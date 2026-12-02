import type { RequestHandler } from 'express';
import { z } from 'zod';
import type { CreateRoomUseCase } from '../application/create-room.use-case.js';
import type { RoomDto } from '../application/room.dto.js';
import { ROOM_RULES } from '../domain/room.rules.js';

export const createRoomSchema = z.object({
    name: z.string().trim().min(1).max(ROOM_RULES.nameMaxLength),
    maxPlayers: z
        .int()
        .min(ROOM_RULES.minPlayers)
        .max(ROOM_RULES.maxPlayers)
        .default(ROOM_RULES.defaultMaxPlayers),
});

export type CreateRoomBody = z.infer<typeof createRoomSchema>;

export function createRoomController(
    createRoom: CreateRoomUseCase,
): RequestHandler<Record<string, string>, RoomDto, CreateRoomBody> {
    return async (req, res) => {
        const room = await createRoom.execute(req.body);
        res.status(201).json(room);
    };
}
