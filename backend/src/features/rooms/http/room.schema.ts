import type { FastifySchema } from 'fastify';
import { z } from 'zod';
import { idSchema } from '../../../shared/http/id.schema.js';
import type { RoomDto } from '../application/room.dto.js';
import { ROOM_RULES } from '../domain/room.rules.js';

export const roomResponseSchema = z.object({
    id: idSchema,
    hostId: idSchema.nullable().meta({
        example: null,
        description:
            'Id of the player who created the room. null until login exists.',
    }),
    name: z.string().meta({ example: 'Midnight race' }),
    maxPlayers: z
        .int()
        .min(ROOM_RULES.minPlayers)
        .max(ROOM_RULES.maxPlayers)
        .meta({
            example: ROOM_RULES.defaultMaxPlayers,
        }),
    mapId: z.string().nullable().meta({
        example: null,
        description: 'Selected map. null until the host picks one.',
    }),
    players: z.array(idSchema).meta({
        description: 'Ids of players who joined the room.',
    }),
    createdAt: z.iso.datetime().meta({ example: '2024-01-01T00:00:00.000Z' }),
    status: z.enum(['waiting', 'started']).meta({
        description: 'waiting: lobby is open. started: race in progress.',
    }),
}) satisfies z.ZodType<RoomDto>;

export const createRoomSchema = {
    tags: ['Rooms'],
    summary: 'Create a room',
    operationId: 'createRoom',
    body: z.object({
        name: z
            .string()
            .trim()
            .min(1)
            .max(ROOM_RULES.nameMaxLength)
            .meta({ example: 'Midnight race' }),
        maxPlayers: z
            .int()
            .min(ROOM_RULES.minPlayers)
            .max(ROOM_RULES.maxPlayers)
            .default(ROOM_RULES.defaultMaxPlayers),
    }),
    response: { 201: roomResponseSchema.describe('Room created') },
} satisfies FastifySchema;
