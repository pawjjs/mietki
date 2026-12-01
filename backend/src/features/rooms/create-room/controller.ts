import type { NextFunction, Request, Response } from 'express';
import type { Room } from '../types.js';
import type { CreateRoomInput } from './schema.js';
import { createRoom } from './usecase.js';

export function createRoomController(
    req: Request<Record<string, string>, Room, CreateRoomInput>,
    res: Response<Room>,
    next: NextFunction,
): void {
    try {
        const room = createRoom(req.body);
        res.status(201).json(room);
    } catch (error) {
        next(error);
    }
}
