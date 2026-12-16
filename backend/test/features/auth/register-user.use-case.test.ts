import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { PasswordHasher } from '../../../src/features/auth/application/password-hasher.js';
import { RegisterUserUseCase } from '../../../src/features/auth/application/register-user.use-case.js';
import type { User } from '../../../src/features/auth/domain/user.js';
import type { UserRepository } from '../../../src/features/auth/domain/user.repository.js';
import { ConflictError } from '../../../src/shared/domain/errors.js';

describe('RegisterUserUseCase', () => {
    it('registers a new user with hashed password', async () => {
        let savedUser: User | null = null;
        const users: UserRepository = {
            findByEmail: async (_email: string) => null,
            findById: async (_id: string) => null,
            save: async (user: User) => {
                savedUser = user;
            },
        };

        const passwordHasher: PasswordHasher = {
            hash: async (password: string) => `hashed-${password}`,
            verify: async () => true,
        };

        const ids = {
            generate: () => 'user123',
        };

        const createAt = new Date('2024-01-01T00:00:00Z');

        const clock = {
            now: () => createAt,
        };

        const useCase = new RegisterUserUseCase(
            users,
            ids,
            clock,
            passwordHasher,
        );

        await useCase.execute({
            email: 'test@example.com',
            password: 'password123',
        });

        const user = savedUser as User | null;
        assert.ok(user);
        assert.equal(user.id, 'user123');
        assert.equal(user.email, 'test@example.com');
        assert.equal(user.passwordHash, 'hashed-password123');
        assert.equal(user.createdAt, createAt);
    });

    it('rejects registration when email already exists', async () => {
        let saveCalled = false;
        let hashCalled = false;

        const users: UserRepository = {
            findById: async () => null,
            findByEmail: async () =>
                ({
                    id: 'existing-user',
                    email: 'test@example.com',
                    passwordHash: 'existing-hash',
                    createdAt: new Date(),
                }) as User,
            save: async () => {
                saveCalled = true;
            },
        };

        const passwordHasher: PasswordHasher = {
            hash: async (password) => {
                hashCalled = true;
                return `hashed:${password}`;
            },
            verify: async () => true,
        };

        const useCase = new RegisterUserUseCase(
            users,
            { generate: () => 'new-user' },
            { now: () => new Date() },
            passwordHasher,
        );

        await assert.rejects(
            useCase.execute({
                email: 'test@example.com',
                password: 'strong-password',
            }),
            ConflictError,
        );

        assert.equal(hashCalled, false);
        assert.equal(saveCalled, false);
    });

    it('propagates repository errors', async () => {
        const databaseError = new Error('Database connection failed');

        const users: UserRepository = {
            findById: async () => null,
            findByEmail: async () => null,
            save: async () => {
                throw databaseError;
            },
        };

        const passwordHasher: PasswordHasher = {
            hash: async () => 'hashed-password',
            verify: async () => true,
        };

        const useCase = new RegisterUserUseCase(
            users,
            { generate: () => 'user-123' },
            { now: () => new Date() },
            passwordHasher,
        );

        await assert.rejects(
            useCase.execute({
                email: 'test@example.com',
                password: 'strong-password',
            }),
            databaseError,
        );
    });
});
