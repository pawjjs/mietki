import { z } from 'zod';

const EnvSchema = z.object({
    HOST: z.string().default('0.0.0.0'),
    PORT: z.coerce.number().int().positive().default(3000),
    DATABASE_URL: z.url(),
});

export const env = EnvSchema.parse(process.env);
