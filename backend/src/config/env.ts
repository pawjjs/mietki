import { envSchema } from 'env-schema';
import { type Static, Type } from 'typebox';

const EnvSchema = Type.Object({
    HOST: Type.String({ default: '0.0.0.0' }),
    PORT: Type.Integer({ minimum: 1, default: 3000 }),
    DATABASE_URL: Type.String({ pattern: '^postgres(ql)?://' }),
    LOG_LEVEL: Type.Enum(
        ['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'],
        { default: 'info' },
    ),
});

export const env = envSchema<Static<typeof EnvSchema>>({ schema: EnvSchema });
