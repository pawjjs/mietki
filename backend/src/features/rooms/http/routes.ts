import { Router } from 'express';
import { validateBody } from '../../../shared/http/validate-body.js';
import type { CreateRoomUseCase } from '../application/create-room.use-case.js';
import {
    createRoomController,
    createRoomSchema,
} from './create-room.controller.js';

export interface RoomsHttpDeps {
    createRoom: CreateRoomUseCase;
}

export function createRoomsRouter(deps: RoomsHttpDeps): Router {
    const router = Router();

    router.post(
        '/',
        validateBody(createRoomSchema),
        createRoomController(deps.createRoom),
    );

    return router;
}
