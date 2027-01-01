import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { Type } from 'typebox';
import { idSchema } from '../../../shared/http/id.schema.js';
import { problemResponse } from '../../../shared/http/problem-details.schema.js';
import type { GetMapUseCase } from '../application/get-map.use-case.js';
import { SCENERIES } from '../domain/game-map.js';

const point = Type.Object({ x: Type.Number(), z: Type.Number() });

const schema = {
    tags: ['Maps'],
    summary: 'Get a map',
    operationId: 'getMap',
    params: Type.Object({ id: idSchema }),
    response: {
        200: Type.Object({
            id: idSchema,
            scenery: Type.Enum([...SCENERIES]),
            start: Type.Object({
                x: Type.Number(),
                z: Type.Number(),
                headingDeg: Type.Number(),
            }),
            racingCurve: Type.Array(Type.Array(point)),
        }),
        404: problemResponse('Map not found'),
    },
};

export const mapRoutes: FastifyPluginAsyncTypebox<{
    useCases: { getMap: GetMapUseCase };
}> = async (app, opts) => {
    app.get('/:id', { schema }, async (req) =>
        opts.useCases.getMap.execute(req.params.id),
    );
};
