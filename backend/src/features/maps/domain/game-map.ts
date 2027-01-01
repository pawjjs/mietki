export interface Point {
    x: number;
    z: number;
}

export type Segment = [Point, Point, Point, Point];
export const SCENERIES = ['desert', 'forest', 'mountains', 'snow'] as const;

export interface GameMap {
    id: string;
    scenery: (typeof SCENERIES)[number];
    start: Point & { headingDeg: number };
    racingCurve: Segment[];
}

const isPoint = (p: unknown): p is Point =>
    typeof p === 'object' &&
    p !== null &&
    Number.isFinite((p as Point).x) &&
    Number.isFinite((p as Point).z);

export function parseGameMap(id: string, content: unknown): GameMap {
    const c = content as Omit<GameMap, 'id'> | null;
    const valid =
        c !== null &&
        typeof c === 'object' &&
        SCENERIES.includes(c.scenery) &&
        isPoint(c.start) &&
        Number.isFinite(c.start.headingDeg) &&
        Array.isArray(c.racingCurve) &&
        c.racingCurve.every(
            (s) => Array.isArray(s) && s.length === 4 && s.every(isPoint),
        );

    if (!valid) throw new Error(`Invalid content of map ${id}`);
    return {
        id,
        scenery: c.scenery,
        start: c.start,
        racingCurve: c.racingCurve,
    };
}
