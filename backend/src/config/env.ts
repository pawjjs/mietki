import { z } from 'zod';

const EnvSchema = z.object({
    PORT: z.coerce.number().int().positive().default(3000),
    DATABASE_URL: z.url(),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace',]).default('info')
});

export const env = EnvSchema.parse(process.env);