import express from 'express';
import { validateBody } from '../../shared/http/validate-body.js';
import { createRoomController } from './create-room/controller.js';
import { createRoomSchema } from './create-room/schema.js';

const router = express.Router();

router.post('/', validateBody(createRoomSchema), createRoomController);

export default router;
