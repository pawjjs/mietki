import { customAlphabet } from 'nanoid';
import type { RoomCodeGenerator } from '../application/room-code-generator.js';
import { ROOM_RULES } from '../domain/room.rules.js';

export class NanoidRoomCodeGenerator implements RoomCodeGenerator {
    private readonly nextCode = customAlphabet(
        ROOM_RULES.codeAlphabet,
        ROOM_RULES.codeLength,
    );

    generate(): string {
        return this.nextCode();
    }
}
