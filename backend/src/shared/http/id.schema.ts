import { Type } from 'typebox';

export const idSchema = Type.String({
    format: 'uuid',
    examples: ['01a26aed-ec80-7487-86d3-0288f4f6cb7f'],
});
