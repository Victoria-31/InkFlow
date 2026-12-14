import { Router } from 'express';
import { idParamSchema, messageSchema } from '@inkflow/shared';
import { getThread, postMessage } from '../controllers/message.controller.js';
import { getClientProject, listClientProjects } from '../controllers/project.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { validateBody, validateParams } from '../middlewares/validate.js';

// Every route below requires a CLIENT session
export const clientSpaceRouter = Router();

clientSpaceRouter.use(requireAuth, requireRole('CLIENT'));
clientSpaceRouter.get('/projects', listClientProjects);
clientSpaceRouter.get('/projects/:id', validateParams(idParamSchema), getClientProject);
clientSpaceRouter.get('/projects/:id/messages', validateParams(idParamSchema), getThread);
clientSpaceRouter.post('/projects/:id/messages', validateParams(idParamSchema), validateBody(messageSchema), postMessage);
