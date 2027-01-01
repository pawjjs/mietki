import { eq } from 'drizzle-orm';
import type { Database } from '../../../shared/infrastructure/db/client.js';
import { maps } from '../../../shared/infrastructure/db/schema.js';
import { type GameMap, parseGameMap } from '../domain/game-map.js';
import type { MapRepository } from '../domain/map.repository.js';

export class DrizzleMapRepository implements MapRepository {
    constructor(private readonly db: Database) {}

    async findById(id: string): Promise<GameMap | null> {
        const [row] = await this.db.select().from(maps).where(eq(maps.id, id));
        return row ? parseGameMap(row.id, row.content) : null;
    }
}
