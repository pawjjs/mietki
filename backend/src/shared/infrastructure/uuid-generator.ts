import { randomUUIDv7 } from 'node:crypto';
import type { IdGenerator } from '../application/id-generator.js';

export class UuidGenerator implements IdGenerator {
    generate(): string {
        return randomUUIDv7();
    }
}
