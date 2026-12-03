import { ValidationError } from '../../../shared/domain/errors.js';
import { ROOM_RULES } from './room.rules.js';

export class InvalidRoomNameError extends ValidationError {
    constructor() {
        super(
            `Room name must be between 1 and ${ROOM_RULES.nameMaxLength} characters`,
            'room.invalid_name',
        );
    }
}

export class InvalidMaxPlayersError extends ValidationError {
    constructor() {
        super(
            `Max players must be an integer between ${ROOM_RULES.minPlayers} and ${ROOM_RULES.maxPlayers}`,
            'room.invalid_max_players',
        );
    }
}
