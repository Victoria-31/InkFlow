import { Router } from 'express';
import { activateAccountSchema } from '@inkflow/shared';
import { activateInvite, getInvite } from '../controllers/invite.controller.js';
import { validateBody } from '../middlewares/validate.js';

export const inviteRouter = Router();

inviteRouter.get('/:token', getInvite);
inviteRouter.post('/:token', validateBody(activateAccountSchema), activateInvite);
