import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import type { CreateRoomUseCase } from '../application/create-room.use-case.js';
import { createRoomSchema, roomResponseSchema } from './room.schema.js';

export interface RoomRoutesOptions {
    readonly useCases: {
        readonly createRoom: CreateRoomUseCase;
    };
}

export const roomRoutes: FastifyPluginAsyncTypebox<RoomRoutesOptions> = async (
    app,
    opts,
) => {
    app.addSchema(roomResponseSchema);

    app.post('', { schema: createRoomSchema }, async (req, reply) => {
        const room = await opts.useCases.createRoom.execute(req.body);
        return reply.status(201).send(room);
    });
};
