import type { Clock } from '../../../shared/application/clock.ts';
import type { IdGenerator } from '../../../shared/application/id-generator.ts';
import { ConflictError } from '../../../shared/domain/errors.js';
import { User } from '../domain/user.js';
import type { UserRepository } from '../domain/user.repository.ts';
import type { PasswordHasher } from './password-hasher.ts';

export interface RegisterUserCommand {
    email: string;
    password: string;
}

export class RegisterUserUseCase {
    constructor(
        private readonly users: UserRepository,
        private readonly ids: IdGenerator,
        private readonly clock: Clock,
        private readonly passwordHasher: PasswordHasher,
    ) {}

    async execute(command: RegisterUserCommand): Promise<void> {
        const existingUser = await this.users.findByEmail(command.email);

        if (existingUser) {
            throw new ConflictError(
                'User with this email already exists',
                'email already exists',
            );
        }

        const passwordHash = await this.passwordHasher.hash(command.password);

        const user = User.create({
            id: this.ids.generate(),
            email: command.email,
            passwordHash,
            createdAt: this.clock.now(),
        });

        await this.users.save(user);
    }
}
