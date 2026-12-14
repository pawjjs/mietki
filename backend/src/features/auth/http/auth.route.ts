import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import type { RegisterUserUseCase } from '../application/register-user.use-case.js';
import { registerSchema } from './auth.schema.js';

export interface AuthRoutesOptions {
    readonly useCases: {
        readonly registerUser: RegisterUserUseCase;
    };
}

export const authRoutes: FastifyPluginAsyncTypebox<AuthRoutesOptions> = async (
    app,
    opts,
) => {
    app.post('/register', { schema: registerSchema }, async (req, reply) => {
        await opts.useCases.registerUser.execute(req.body);
        return reply.status(201).send();
    });
};
