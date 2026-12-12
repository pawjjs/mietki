import { z } from 'zod';

export const idSchema = z
    .uuid()
    .meta({ example: '123e4567-e89b-12d3-a456-426614174000' });
