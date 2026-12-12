import type { FastifySchema } from 'fastify';
import { Type } from 'typebox';
import { idSchema } from '../../../shared/http/id.schema.js';
import { ROOM_RULES } from '../domain/room.rules.js';

export const roomResponseSchema = Type.Object(
    {
        id: idSchema,
        hostId: Type.Union([idSchema, Type.Null()], {
            examples: [null],
            description:
                'Id of the player who created the room. null until login exists.',
        }),
        name: Type.String({ examples: ['Midnight race'] }),
        maxPlayers: Type.Integer({
            minimum: ROOM_RULES.minPlayers,
            maximum: ROOM_RULES.maxPlayers,
            examples: [ROOM_RULES.defaultMaxPlayers],
        }),
        mapId: Type.Union([Type.String(), Type.Null()], {
            examples: [null],
            description: 'Selected map. null until the host picks one.',
        }),
        players: Type.Array(idSchema, {
            description: 'Ids of players who joined the room.',
        }),
        createdAt: Type.String({
            format: 'date-time',
            examples: ['2024-01-01T00:00:00.000Z'],
        }),
        status: Type.Enum(['waiting', 'started'], {
            description: 'waiting: lobby is open. started: race in progress.',
        }),
    },
    { description: 'Room created' },
);

export const createRoomSchema = {
    tags: ['Rooms'],
    summary: 'Create a room',
    operationId: 'createRoom',
    body: Type.Object({
        name: Type.String({
            minLength: 1,
            maxLength: ROOM_RULES.nameMaxLength,
            examples: ['Midnight race'],
        }),
        maxPlayers: Type.Integer({
            minimum: ROOM_RULES.minPlayers,
            maximum: ROOM_RULES.maxPlayers,
            default: ROOM_RULES.defaultMaxPlayers,
        }),
    }),
    response: {
        201: roomResponseSchema,
    },
} satisfies FastifySchema;
