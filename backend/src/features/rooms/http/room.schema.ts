import type { FastifySchema } from 'fastify';
import { Type } from 'typebox';
import { idSchema } from '../../../shared/http/id.schema.js';
import { problemResponse } from '../../../shared/http/problem-details.schema.js';
import { typedRef } from '../../../shared/http/typed-ref.js';
import { ROOM_RULES } from '../domain/room.rules.js';

export const roomResponseSchema = Type.Object(
    {
        id: idSchema,
        code: Type.String({
            examples: ['qBmdFh6r'],
            description: 'Short code used to join the room.',
        }),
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
        players: Type.Array(idSchema),
        createdAt: Type.String({
            format: 'date-time',
            examples: ['2026-12-12T15:45:07.200Z'],
        }),
        status: Type.Enum(['waiting', 'started']),
    },
    { $id: 'Room' },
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
        maxPlayers: Type.Optional(
            Type.Integer({
                minimum: ROOM_RULES.minPlayers,
                maximum: ROOM_RULES.maxPlayers,
                default: ROOM_RULES.defaultMaxPlayers,
            }),
        ),
    }),
    response: {
        201: typedRef(roomResponseSchema, { description: 'Room created' }),
        400: problemResponse('Invalid request body'),
    },
} satisfies FastifySchema;
