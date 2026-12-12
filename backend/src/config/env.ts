import { Type } from 'typebox';
import { Value } from 'typebox/value';

const EnvSchema = Type.Object({
    HOST: Type.String({ default: '0.0.0.0' }),
    PORT: Type.Integer({ minimum: 1, default: 3000 }),
    DATABASE_URL: Type.String({ format: 'uri' }),
});

// Fill in defaults and turn strings like "3000" into numbers.
const values = Value.Convert(
    EnvSchema,
    Value.Default(EnvSchema, { ...process.env }),
);

// List the bad variables by name only. Their values can be secrets.
if (!Value.Check(EnvSchema, values)) {
    const problems = [...Value.Errors(EnvSchema, values)].map(
        (error) => `${error.instancePath.slice(1) || 'env'} ${error.message}`,
    );
    throw new Error(`Invalid environment variables: ${problems.join('; ')}`);
}

export const env = values;
