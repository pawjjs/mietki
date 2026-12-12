import { Type } from 'typebox';

export const idSchema = Type.String({
    format: 'uuid',
    examples: ['123e4567-e89b-12d3-a456-426614174000'],
});
