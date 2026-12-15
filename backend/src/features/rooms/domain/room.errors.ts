import {
    ConflictError,
    ValidationError,
} from '../../../shared/domain/errors.js';
import { ROOM_RULES } from './room.rules.js';

export class InvalidRoomNameError extends ValidationError {
    constructor() {
        super(
            `Room name must be between 1 and ${ROOM_RULES.nameMaxLength} characters`,
            'room_invalid_name',
        );
    }
}

export class InvalidMaxPlayersError extends ValidationError {
    constructor() {
        super(
            `Max players must be an integer between ${ROOM_RULES.minPlayers} and ${ROOM_RULES.maxPlayers}`,
            'room_invalid_max_players',
        );
    }
}

export class RoomCodeTakenError extends ConflictError {
    constructor() {
        super('Room code is already in use', 'room_code_taken');
    }
}
