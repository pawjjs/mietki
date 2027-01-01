import type { GameMap } from './game-map.js';

export interface MapRepository {
    findById(id: string): Promise<GameMap | null>;
}
