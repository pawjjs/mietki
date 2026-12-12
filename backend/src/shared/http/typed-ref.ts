import { type Static, type TSchema, type TSchemaOptions, Type } from 'typebox';

/**
 * Typed `Type.Ref()` to a schema added with `app.addSchema()`.
 * @see {@link https://github.com/sinclairzx81/typebox/discussions/1071}
 * @see {@link https://github.com/fastify/fastify-type-provider-typebox/issues/240}
 */
export function typedRef<T extends TSchema>(
    schema: T,
    options?: TSchemaOptions,
) {
    const id = (schema as { $id?: string }).$id;
    if (!id) {
        throw new Error('typedRef() needs a schema with $id');
    }
    return Type.Unsafe<Static<T>>(Type.Ref(id, options));
}
