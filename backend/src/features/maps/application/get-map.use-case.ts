import { NotFoundError } from '../../../shared/domain/errors.js';
import type { GameMap } from '../domain/game-map.js';
import type { MapRepository } from '../domain/map.repository.js';

export class GetMapUseCase {
    constructor(private readonly maps: MapRepository) {}

    async execute(id: string): Promise<GameMap> {
        const map = await this.maps.findById(id);
        if (!map) throw new NotFoundError('Map not found', 'map_not_found');
        return map;
    }
}
