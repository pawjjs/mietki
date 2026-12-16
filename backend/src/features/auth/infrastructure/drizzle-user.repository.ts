import { eq } from 'drizzle-orm';
import type { Database } from '../../../shared/infrastructure/db/client.js';
import { users } from '../../../shared/infrastructure/db/schema.js';
import { User } from '../domain/user.js';
import type { UserRepository } from '../domain/user.repository.js';

export class DrizzleUserRepository implements UserRepository {
    constructor(private readonly db: Database) {}

    async findById(id: string): Promise<User | null> {
        const [row] = await this.db
            .select()
            .from(users)
            .where(eq(users.id, id))
            .limit(1);
        if (!row) {
            return null;
        }
        return User.create({
            id: row.id,
            email: row.email,
            passwordHash: row.passwordHash,
            createdAt: row.createdAt,
        });
    }
    async findByEmail(email: string): Promise<User | null> {
        const [row] = await this.db
            .select()
            .from(users)
            .where(eq(users.email, email))
            .limit(1);
        if (!row) {
            return null;
        }

        return User.create({
            id: row.id,
            email: row.email,
            passwordHash: row.passwordHash,
            createdAt: row.createdAt,
        });
    }
    async save(user: User): Promise<void> {
        await this.db.insert(users).values({
            id: user.id,
            email: user.email,
            passwordHash: user.passwordHash,
            createdAt: user.createdAt,
        });
    }
}
